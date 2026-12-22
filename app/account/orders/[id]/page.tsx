"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { AccountSpinner, BackLink, GuideBand, Notice, SignInNeeded } from "@/components/account/AccountParts";
import { DownloadList } from "@/components/account/DownloadList";
import { hasLiveDownloads, paymentNote } from "@/components/account/orders";
import { ProductThumb } from "@/components/matchbox/ProductThumb";
import { Button } from "@/components/ui/button";
import { cn, formatDate, formatPrice } from "@/lib/utils";

interface ShippingStep {
  key: string;
  label: string;
  completed: boolean;
  current: boolean;
}

interface OrderWithTracking {
  id: string;
  amount: number;
  status: string;
  shippingStatus: string | null;
  shippingStatusLabel: string;
  shippingProgress: ShippingStep[];
  trackingNumber: string | null;
  shippingCarrier: string | null;
  trackingUrl: string | null;
  estimatedDelivery: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  shippingAddress: string | null;
  customerName: string | null;
  customerEmail: string | null;
  paymentMethod: string | null;
  createdAt: string;
  isCancelled: boolean;
  isDelivered: boolean;
  itemCount: number;
  isGift: boolean;
  giftMessage: string | null;
  giftRecipientName: string | null;
  giftRecipientEmail: string | null;
  hidePrice: boolean;
  shipsSomething: boolean;
  downloads: Array<{
    url: string;
    productTitle: string;
    filename: string;
    downloadsLeft: number;
  }>;
  items: Array<{
    id: string;
    title: string;
    price: number;
    quantity: number;
    variantSize: string | null;
    variantColor: string | null;
    variantMaterial: string | null;
    product: {
      id: string;
      image: string;
      description: string | null;
    };
    variant: {
      id: string;
      image: string | null;
    } | null;
  }>;
}

export default function OrderDetailPage() {
  const { data: session, status } = useSession();
  const params = useParams<{ id: string }>();
  const orderId = params?.id;
  const isLoaded = status !== "loading";
  const isSignedIn = !!session;
  const [order, setOrder] = useState<OrderWithTracking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMissing, setIsMissing] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;
    try {
      const response = await fetch(`/api/orders/${orderId}`);
      // notFound() only works while rendering; thrown here it would be
      // caught below and shown as "NEXT_HTTP_ERROR_FALLBACK;404".
      if (response.status === 404) {
        setIsMissing(true);
        return;
      }
      if (!response.ok) {
        throw new Error("Couldn’t load this order. Refresh the page, or go back to your orders.");
      }
      const data = await response.json();
      setOrder(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (isLoaded && isSignedIn && orderId) {
      fetchOrder();
    }
  }, [isLoaded, isSignedIn, orderId, fetchOrder]);

  if (isMissing) {
    notFound();
  }

  // `loading` only clears after a fetch, which never starts when signed out.
  if (!isLoaded || (isSignedIn && loading)) return <AccountSpinner label="Loading order details…" />;
  if (!isSignedIn) {
    return <SignInNeeded to="see this order" callbackUrl={`/account/orders/${orderId ?? ""}`} />;
  }

  if (error) {
    return (
      <div className="pb-20">
        <Notice
          art="burnt"
          title="This order did not load"
          action={
            <Button asChild size="lg">
              <Link href="/account/orders">Back to your orders</Link>
            </Button>
          }
        >
          <span role="alert">{error}</span>
        </Notice>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const back = <BackLink href="/account/orders">Back to your orders</BackLink>;
  const payment = paymentNote(order.status);
  const downloads = order.downloads ?? [];
  const guide = downloads[0]?.productTitle;

  return (
    <div className="pb-20">
      {guide ? (
        <GuideBand guide={guide}>
          {back}
          <h1>{downloads.length === 1 ? "Your guide is ready" : "Your guides are ready"}</h1>
          <div className="mt-6">
            <DownloadList downloads={downloads} />
          </div>
          <p className="mt-4!">
            Each link works a limited number of times, so save the files. Reply to your order email if you run out.
          </p>
        </GuideBand>
      ) : (
        <>
          {back}
          <h1>{payment === "Refunded" ? "This order was refunded" : "Your order"}</h1>
          <OrderLead order={order} />
        </>
      )}

      {!order.isCancelled && order.shipsSomething !== false && order.shippingProgress?.length > 0 && (
        <Delivery order={order} />
      )}

      <div className="grid items-start gap-12 pt-12 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
        <section aria-labelledby="items-heading">
          <h2 id="items-heading">What you bought</h2>
          <ul className="mt-5 divide-y divide-border border-y-2 border-foreground">
            {order.items.map((item) => {
              const variantDetails = [item.variantSize, item.variantColor, item.variantMaterial].filter(Boolean);
              return (
                <li key={item.id} className="grid grid-cols-[4.5rem_1fr_auto] gap-x-4 py-5 sm:grid-cols-[6rem_1fr_auto] sm:gap-x-6">
                  <ProductThumb title={item.title} image={item.variant?.image || item.product.image} className="w-full" />
                  <div className="min-w-0">
                    <h3 className="wrap-break-word font-sans text-lg font-bold leading-snug">
                      <Link href={`/products/${item.product.id}`} className="quiet-link">
                        {item.title}
                      </Link>
                    </h3>
                    {variantDetails.length > 0 && (
                      <p className="mt-1! text-muted-foreground">{variantDetails.join(", ")}</p>
                    )}
                    {item.quantity > 1 && (
                      <p className="mt-1! text-muted-foreground">
                        {item.quantity} at {formatPrice(item.price)} each
                      </p>
                    )}
                  </div>
                  <p className="mt-0! font-bold tabular-nums">{formatPrice(item.price * item.quantity)}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="receipt-heading" className="rounded-md bg-muted p-5 sm:p-7">
          <h2 id="receipt-heading" className="text-card-title">Receipt</h2>
          <dl className="mt-4 space-y-3">
            <Fact term="Order ID">
              <span translate="no">{order.id}</span>
            </Fact>
            <Fact term="Placed">{formatDate(order.createdAt, "longWithTime")}</Fact>
            <Fact term="Payment">{payment ?? "Paid"}</Fact>
            {(order.customerName || order.customerEmail) && (
              <Fact term="Bought by">
                {order.customerName && <span className="block">{order.customerName}</span>}
                {order.customerEmail}
              </Fact>
            )}
            {order.shippingAddress && <Fact term="Shipping address">{order.shippingAddress}</Fact>}
          </dl>
          <dl className="mt-5 flex items-baseline justify-between gap-4 border-t-2 border-foreground pt-4">
            <dt className="text-lg font-bold">Total</dt>
            <dd data-voice="display" className="font-display text-4xl leading-none">{formatPrice(order.amount)}</dd>
          </dl>
        </section>
      </div>

      {order.isGift && (
        <section aria-labelledby="gift-heading" className="pt-12">
          <h2 id="gift-heading">
            {order.giftRecipientName ? `A gift for ${order.giftRecipientName}` : "This order is a gift"}
          </h2>
          {order.giftMessage && (
            <blockquote className="mt-4 max-w-xl wrap-break-word text-xl">&ldquo;{order.giftMessage}&rdquo;</blockquote>
          )}
          {order.hidePrice && <p className="mt-3! text-muted-foreground">Prices are hidden on the packing slip.</p>}
          {order.giftRecipientEmail && (
            <p className="mt-1! text-muted-foreground">The recipient will be notified.</p>
          )}
        </section>
      )}
    </div>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-bold">{term}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  );
}

/** One sentence on where the order stands when there is no file to hand over. */
function OrderLead({ order }: { order: OrderWithTracking }) {
  if (order.isCancelled) {
    return (
      <p className="mt-4! max-w-xl text-lg">
        This order was cancelled.{" "}
        <Link href="/contact" className="link font-bold">
          Contact us
        </Link>{" "}
        if you have any questions.
      </p>
    );
  }
  if (order.shipsSomething !== false) return null;
  if (!hasLiveDownloads(order.status)) {
    return (
      <p className="mt-4! max-w-xl text-lg">
        {order.status === "pending"
          ? "The payment has not gone through yet. The download appears here once it does."
          : "Its download links no longer work."}
      </p>
    );
  }
  return (
    <p className="mt-4! max-w-xl text-lg">
      There is no download link on this order yet. If it does not show up in a few minutes,{" "}
      <Link href="/contact" className="link font-bold">
        write to us
      </Link>{" "}
      with the order ID.
    </p>
  );
}

function Delivery({ order }: { order: OrderWithTracking }) {
  return (
    <section aria-labelledby="delivery-heading" className="pt-12" data-testid="shipping-progress">
      <h2 id="delivery-heading">Delivery</h2>
      {order.deliveredAt ? (
        <p className="mt-3! text-lg">Delivered on {formatDate(order.deliveredAt, "longWithTime")}.</p>
      ) : (
        order.estimatedDelivery && (
          <p className="mt-3! text-lg">Estimated delivery: {formatDate(order.estimatedDelivery, "long")}.</p>
        )
      )}
      <ol className="mt-6 grid gap-x-2 gap-y-3 sm:grid-cols-5">
        {order.shippingProgress.map((step) => (
          <li
            key={step.key}
            aria-current={step.current ? "step" : undefined}
            className={cn(
              "border-l-8 py-1 pl-3 max-sm:min-h-10 sm:border-l-0 sm:border-t-8 sm:pl-0 sm:pt-3",
              step.completed ? "border-primary" : "border-border text-muted-foreground",
              step.current && "font-bold"
            )}
          >
            {step.label}
            {step.completed && <span className="sr-only">, done</span>}
          </li>
        ))}
      </ol>
      {order.trackingNumber && (
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3" data-testid="tracking-number">
          <p className="wrap-anywhere">
            Tracking number{" "}
            <span className="font-mono font-bold" translate="no">
              {order.trackingNumber}
            </span>
            {order.shippingCarrier && `, with ${order.shippingCarrier}`}
          </p>
          {order.trackingUrl && (
            <Button asChild variant="outline">
              <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer">
                Track package
              </a>
            </Button>
          )}
        </div>
      )}
      {order.shippedAt && (
        <p className="mt-3! text-muted-foreground">Shipped on {formatDate(order.shippedAt, "long")}.</p>
      )}
    </section>
  );
}
