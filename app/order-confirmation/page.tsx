"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/lib/providers/CartProvider";
import { GuideBand } from "@/components/account/AccountParts";
import { DownloadList, type DownloadItem } from "@/components/account/DownloadList";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

interface OrderDetails {
  id: string;
  amount: number;
  status: string;
  customerName: string | null;
  customerEmail: string | null;
  shippingAddress: string | null;
  createdAt: string;
  estimatedDelivery: string | null;
  isGift: boolean;
  giftMessage: string | null;
  giftRecipientName: string | null;
  giftRecipientEmail: string | null;
  hidePrice: boolean;
  itemCount: number;
  shipsSomething: boolean;
  downloads: DownloadItem[];
}

// Stripe redirects here as soon as the payment succeeds; the webhook that
// marks the order paid and creates the download links can land a moment
// later. Poll briefly instead of showing an empty order.
const POLL_ATTEMPTS = 8;
const POLL_INTERVAL_MS = 2000;

function OrderConfirmationContent() {
  const { clearCart } = useCart();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [loading, setLoading] = useState(Boolean(sessionId));
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);

  const fetchOrderDetails = useCallback(async (): Promise<OrderDetails | null> => {
    if (!sessionId) return null;
    try {
      const response = await fetch(
        `/api/orders/by-session?session_id=${encodeURIComponent(sessionId)}`
      );
      if (!response.ok) return null;
      const data = await response.json();
      return (data.data as OrderDetails) ?? null;
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Failed to fetch order details:", error);
      }
      return null;
    }
  }, [sessionId]);

  useEffect(() => {
    // Only a return from Stripe empties the cart; landing here any other way
    // must not throw away what the shopper was about to buy.
    if (!sessionId) return;
    clearCart();

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async (attempt: number) => {
      const order = await fetchOrderDetails();
      if (cancelled) return;
      if (order) setOrderDetails(order);
      const settled = order && order.status !== "pending";
      if (settled || attempt + 1 >= POLL_ATTEMPTS) {
        setLoading(false);
        return;
      }
      timer = setTimeout(() => poll(attempt + 1), POLL_INTERVAL_MS);
    };
    poll(0);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [clearCart, fetchOrderDetails, sessionId]);

  const orderDate = formatDate(orderDetails?.createdAt ?? new Date());
  const shipsSomething = orderDetails?.shipsSomething ?? false;
  const downloads = orderDetails?.downloads ?? [];
  const estimatedDelivery = orderDetails?.estimatedDelivery
    ? formatDate(orderDetails.estimatedDelivery)
    : "5–10 business days";

  if (!sessionId) {
    return (
      <div className="container py-12">
        <div className="mx-auto max-w-lg rounded-lg border border-border bg-card p-8 text-center">
          <h1 className="font-display text-3xl font-semibold">No order to show</h1>
          <p className="mt-3 text-muted-foreground">
            This page confirms an order after checkout. Your past orders are in your account.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/collections" className="cta-primary flex-1 text-center">
              Continue shopping
            </Link>
            <Link href="/account/orders" className="cta-secondary flex-1 text-center">
              View your orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const orderId = orderDetails?.id ? `#${orderDetails.id.slice(0, 8)}` : "N/A";

  const guide = downloads[0]?.productTitle;

  const lead = !orderDetails
    ? "Thank you for your purchase."
    : shipsSomething && downloads.length > 0
      ? "Thank you. Your guides are ready below. Printed items are made to order and usually ship within 2–5 business days."
      : shipsSomething
        ? "Thank you. Your items are printed to order and usually ship within 2–5 business days. We email you the tracking number."
        : downloads.length === 1
          ? "Thank you. Your guide is ready to download below."
          : "Thank you. Your guides are ready to download below.";

  return (
    <div className="pb-20">
      {guide ? (
        <GuideBand guide={guide}>
          <h1>Order confirmed</h1>
          <p className="mt-4! max-w-xl text-lg">{lead}</p>
          <section aria-labelledby="downloads-heading" className="mt-6">
            <h2 id="downloads-heading" className="mb-3 text-card-title">
              Your downloads
            </h2>
            <DownloadList downloads={downloads} />
            <p className="mt-3!">The same links are in your confirmation email.</p>
          </section>
        </GuideBand>
      ) : (
        <>
          <h1>Order confirmed</h1>
          <p className="mt-4! max-w-xl text-lg">{lead}</p>
          {loading && (
            <p role="status" className="flex items-center gap-3 text-lg font-bold">
              <span className="loading-spinner shrink-0" aria-hidden="true" />
              Confirming your payment…
            </p>
          )}
        </>
      )}

      <div className="max-w-xl pt-10">
        <dl className="divide-y divide-border border-y-2 border-foreground">
          <div className="flex justify-between gap-6 py-3">
            <dt>Order number</dt>
            <dd className="font-bold" translate="no">{orderId}</dd>
          </div>
          <div className="flex justify-between gap-6 py-3">
            <dt>Order date</dt>
            <dd className="font-bold" suppressHydrationWarning>{orderDate}</dd>
          </div>
          {shipsSomething && (
            <div className="flex justify-between gap-6 py-3">
              <dt>Estimated delivery</dt>
              <dd className="font-bold" suppressHydrationWarning>{estimatedDelivery}</dd>
            </div>
          )}
        </dl>

        {orderDetails?.isGift && (
          <section aria-labelledby="gift-heading" className="mt-8">
            <h2 id="gift-heading" className="text-card-title">
              {orderDetails.giftRecipientName ? `A gift for ${orderDetails.giftRecipientName}` : "Gift order"}
            </h2>
            {orderDetails.giftMessage && (
              <blockquote className="mt-2 wrap-break-word text-lg">&ldquo;{orderDetails.giftMessage}&rdquo;</blockquote>
            )}
            {orderDetails.hidePrice && (
              <p className="mt-2! text-muted-foreground">Prices will be hidden on the packing slip.</p>
            )}
            {orderDetails.giftRecipientEmail && (
              <p className="mt-1! text-muted-foreground">The gift recipient will be notified when it ships.</p>
            )}
          </section>
        )}

        <p>A confirmation email is on its way with the details of your order.</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/account/orders">View all orders</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/products">Continue shopping</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12" role="status">
          Loading order details…
        </div>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
