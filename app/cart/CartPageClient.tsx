"use client";

import { useEffect, useState, memo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/providers/CartProvider";
import { useSavedItems } from "@/hooks/useSavedItems";
import { formatPrice } from "@/lib/utils";
import type { CartItem } from "@/types/cart";
import CheckoutForm from "@/components/checkout/checkout-form";
import {
  DEFAULT_CHECKOUT_DISCOUNT_STATE,
  type CheckoutDiscountState,
} from "@/components/checkout/DiscountSection";
import ErrorBoundary from "@/components/layout/error-boundary";
import { SmallLabel } from "@/components/matchbox/Matchbox";
import { ProductThumb } from "@/components/matchbox/ProductThumb";
import { isGuideImage } from "@/components/matchbox/labels";
import { LoadingShimmer } from "@/components/ui/loading-shimmer";

// Lazy load non-critical components
const ProductRecommendations = dynamic(
  () => import("@/components/cart/product-recommendations"),
  { ssr: false }
);

const SavedItems = dynamic(
  () => import("@/components/cart/saved-items"),
  { ssr: false }
);

// Memoized cart item component to prevent unnecessary re-renders
const CartItemRow = memo(({ 
  item, 
  updateQuantity, 
  removeItem,
  saveForLater
}: { 
  item: CartItem; 
  updateQuantity: (id: string, quantity: number, variantId?: string | null) => void;
  removeItem: (id: string, variantId?: string | null, cartItemId?: string) => void;
  saveForLater: (item: CartItem) => void;
}) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  // Two variants of one product share item.id, so key DOM ids on the variant too.
  const rowId = item.variantId ? `${item.id}-${item.variantId}` : item.id;
  const variantDetails = item.variant
    ? [item.variant.size, item.variant.color, item.variant.material].filter(Boolean).join(" / ")
    : "";
  
  const handleSaveForLater = () => {
    setIsSaving(true);
    saveForLater(item);
    removeItem(item.id, item.variantId ?? null, item.cartItemId);
    // Reset saving state after a short delay
    setTimeout(() => setIsSaving(false), 600);
  };

  return (
    <li
      data-testid="cart-item"
      className="cart-item grid grid-cols-[5.5rem_1fr] gap-x-4 gap-y-4 py-6 sm:grid-cols-[8rem_1fr] sm:gap-x-6"
    >
      <Link href={`/products/${item.id}`} tabIndex={-1} aria-hidden="true">
        <ProductThumb title={item.title} image={item.image} className="w-full" />
      </Link>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-4">
          <h2 className="min-w-0 wrap-break-word text-card-title">
            <Link href={`/products/${item.id}`} className="quiet-link">
              {item.title}
            </Link>
          </h2>
          <span data-voice="display" className="font-display text-[1.625rem] leading-none">
            {formatPrice(item.price * item.quantity)}
          </span>
        </div>
        {variantDetails && <p className="mt-1! text-muted-foreground">{variantDetails}</p>}
        {item.quantity > 1 && (
          <p className="mt-1! text-muted-foreground">{formatPrice(item.price)} each</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-2">
            <label htmlFor={`quantity-${rowId}`}>Quantity</label>
            <input
              inputMode="numeric"
              name="quantity"
              autoComplete="off"
              type="number"
              id={`quantity-${rowId}`}
              min="1"
              max="99"
              disabled={isUpdating}
              className="input-field h-11 w-18 rounded-md px-3 text-base tabular-nums"
              value={item.quantity}
              onChange={(e) => {
                const quantity = parseInt(e.target.value);
                if (quantity >= 1 && quantity <= 99) {
                  setIsUpdating(true);
                  updateQuantity(item.id, quantity, item.variantId ?? null);
                  // Reset updating state after a short delay
                  setTimeout(() => setIsUpdating(false), 600);
                }
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.id, item.variantId ?? null, item.cartItemId)}
            aria-label={`Remove ${item.title} from cart`}
            className="link tap font-semibold"
          >
            Remove
          </button>
          <button
            type="button"
            onClick={handleSaveForLater}
            disabled={isSaving}
            aria-label={`Save ${item.title} for later`}
            className="link tap font-semibold"
          >
            Save for later
          </button>
        </div>
      </div>
    </li>
  );
});

CartItemRow.displayName = "CartItemRow";

export default function CartPageClient() {
  const { status } = useSession();
  const {
    cart,
    removeItem,
    updateQuantity,
    isLoading,
    cartTotal,
    hasInitializedCart,
    fetchCartItems
  } = useCart();
  const { saveItem } = useSavedItems();

  const [discounts, setDiscounts] = useState<CheckoutDiscountState>(DEFAULT_CHECKOUT_DISCOUNT_STATE);

  const items = cart.items || [];

  // Fetch cart items when the page loads
  useEffect(() => {
    fetchCartItems();
  }, [fetchCartItems]);

  // Note: Guest users can view cart but will need to sign in at checkout
  // This allows cart persistence for guests which improves conversion

  // Session status is always "loading" on the server, so returning a bare
  // spinner here meant /cart server-rendered as a spinner and nothing else -
  // no heading, no content, no h1 in the document outline. It also put a
  // full-viewport spinner in front of every visitor, including the guests the
  // comment above says are welcome to use the cart. The shell renders
  // immediately now and only the item list waits.
  const isResolving = status === "loading" || (isLoading && !hasInitializedCart);

  const downloadsOnly = items.every((item: CartItem) => isGuideImage(item.image));

  if (!isResolving && items.length === 0) {
    return (
      <div className="pb-20">
        <div className="grid items-center gap-8 pt-4 sm:grid-cols-[14rem_1fr] sm:gap-12">
          <SmallLabel art="match" tone="yellow" className="max-w-52" />
          <div>
            <h1>Your cart is empty</h1>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              The guides are free, so they download without a cart. Not sure which one? The quiz takes two minutes.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/guides">See the guides</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/quiz">Take the quiz</Link>
              </Button>
            </div>
          </div>
        </div>
        <ErrorBoundary>
          <SavedItems />
        </ErrorBoundary>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <h1>Your cart</h1>
      {isResolving ? (
        <div className="mt-8 space-y-4">
          <LoadingShimmer number={2} />
        </div>
      ) : (
        <>
          <div className="mt-6 grid items-start gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
            <div>
              <ul className="divide-y-2 divide-border border-y-2 border-foreground">
                {items.map((item: CartItem) => (
                  <CartItemRow
                    key={item.cartItemId ?? `${item.id}:${item.variantId ?? ""}`}
                    item={item}
                    updateQuantity={updateQuantity}
                    removeItem={removeItem}
                    saveForLater={saveItem}
                  />
                ))}
              </ul>
              <ErrorBoundary>
                <SavedItems />
              </ErrorBoundary>
            </div>

            <section aria-labelledby="checkout-heading" className="rounded-md border-2 border-foreground p-5 sm:p-7">
              <h2 id="checkout-heading">Check out</h2>
              <dl className="mt-4 text-lg" data-testid="cart-summary">
                <div className="flex justify-between gap-4 py-1">
                  <dt>Delivery</dt>
                  <dd className="text-right">
                    {downloadsOnly ? "Free, by download" : "Worked out on the payment page"}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-1">
                  <dt className="font-bold">Total</dt>
                  <dd data-voice="display" className="font-display text-4xl leading-none" data-testid="total">
                    {formatPrice(Math.max(0, cartTotal.raw - discounts.totalDiscount))}
                  </dd>
                </div>
              </dl>
              <div className="mt-6">
                <ErrorBoundary>
                  <CheckoutForm onDiscountChange={setDiscounts} downloadsOnly={downloadsOnly} />
                </ErrorBoundary>
              </div>
            </section>
          </div>

          <ErrorBoundary>
            <ProductRecommendations />
          </ErrorBoundary>
        </>
      )}
    </div>
  );
}
