"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/providers/CartProvider";
import { formatPrice } from "@/lib/utils";
import type { CartItem } from "@/types/cart";
import CheckoutForm from "@/components/checkout/checkout-form";
import ErrorBoundary from "@/components/layout/error-boundary";
import { ProductThumb } from "@/components/matchbox/ProductThumb";
import { isGuideImage } from "@/components/matchbox/labels";
import { LoadingShimmer } from "@/components/ui/loading-shimmer";
import {
  DEFAULT_CHECKOUT_DISCOUNT_STATE,
  type CheckoutDiscountState,
} from "@/components/checkout/DiscountSection";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const {
    cart,
    isLoading,
    cartTotal,
    hasInitializedCart,
    fetchCartItems
  } = useCart();
  const [discounts, setDiscounts] = useState<CheckoutDiscountState>(
    DEFAULT_CHECKOUT_DISCOUNT_STATE
  );

  const items = cart.items || [];
  const totalDiscount = discounts.totalDiscount || 0;
  const discountedSubtotal = Math.max(0, cartTotal.raw - totalDiscount);

  // Fetch cart items when the page loads
  useEffect(() => {
    fetchCartItems();
  }, [fetchCartItems]);

  // Redirect to sign in if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin?callbackUrl=/checkout");
    }
  }, [status, router]);

  // Note: We don't redirect to cart when empty - we show the empty state message instead
  // This allows users to access the checkout page even if their cart is empty

  if (status === "loading") {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="loading-spinner" role="status" aria-label="Loading checkout" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const downloadsOnly = items.every((item: CartItem) => isGuideImage(item.image));

  return (
    <div className="pb-20">
      <h1>Check out</h1>

      {isLoading && !hasInitializedCart ? (
        <div className="mt-8 space-y-4">
          <LoadingShimmer number={2} />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-5">
          <h2 className="text-card-title">Your cart is empty</h2>
          <p className="mt-3 text-lg text-muted-foreground">There is nothing to pay for: the guides are free downloads.</p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/guides">See the guides</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <ErrorBoundary>
            <CheckoutForm onDiscountChange={setDiscounts} downloadsOnly={downloadsOnly} backToCart />
          </ErrorBoundary>

          <section
            aria-labelledby="order-heading"
            className="rounded-md bg-muted p-5 sm:p-7"
            data-testid="order-summary"
          >
            <h2 id="order-heading">Your order</h2>
            <ul className="mt-4 divide-y divide-border">
              {items.map((item: CartItem) => (
                <li
                  key={item.cartItemId ?? `${item.id}:${item.variantId ?? ""}`}
                  className="flex items-center gap-4 py-4"
                  data-testid="checkout-item"
                >
                  <ProductThumb title={item.title} image={item.image} className="w-20" />
                  <div className="min-w-0 flex-1">
                    <h3 className="wrap-break-word font-sans text-lg font-bold leading-snug">{item.title}</h3>
                    {item.quantity > 1 && (
                      <p className="mt-0.5! text-muted-foreground">Quantity {item.quantity}</p>
                    )}
                  </div>
                  <p className="mt-0! font-bold tabular-nums">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>

            <dl className="border-t-2 border-foreground pt-4">
              {discounts.loyaltyDiscountAmount > 0 && (
                <div className="flex justify-between gap-4 py-1">
                  <dt>Loyalty points</dt>
                  <dd className="tabular-nums">{formatPrice(discounts.loyaltyDiscountAmount)} off</dd>
                </div>
              )}
              {(discounts.giftCardAmount || 0) > 0 && (
                <div className="flex justify-between gap-4 py-1">
                  <dt>Gift card</dt>
                  <dd className="tabular-nums">{formatPrice(discounts.giftCardAmount || 0)} off</dd>
                </div>
              )}
              <div className="flex justify-between gap-4 py-1">
                <dt>Delivery</dt>
                <dd className="text-right">
                  {downloadsOnly ? "Free, by download" : "Worked out on the payment page"}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-1" data-testid="total">
                <dt className="text-lg font-bold">Total</dt>
                <dd data-voice="display" className="font-display text-4xl leading-none">{formatPrice(discountedSubtotal)}</dd>
              </div>
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
