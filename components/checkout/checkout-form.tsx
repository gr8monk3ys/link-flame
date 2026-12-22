"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/lib/providers/CartProvider";
import { toast } from "sonner";
import { GiftOptions, GiftOptionsData } from "./GiftOptions";
import {
  DiscountSection,
  DEFAULT_CHECKOUT_DISCOUNT_STATE,
  type CheckoutDiscountState,
} from "./DiscountSection";

// Form validation types
type FormErrors = {
  [key: string]: string;
};

interface CheckoutFormProps {
  onDiscountChange?: (discounts: CheckoutDiscountState) => void;
  /** Every item is a PDF: nothing ships, so nothing is said about shipping. */
  downloadsOnly?: boolean;
  /** Show the way back when the cart is not already on this page. */
  backToCart?: boolean;
}

export default function CheckoutForm({
  onDiscountChange,
  downloadsOnly = false,
  backToCart = false,
}: CheckoutFormProps) {
  const router = useRouter();
  const { cart, cartTotal } = useCart();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const [giftOptions, setGiftOptions] = useState<GiftOptionsData>({
    isGift: false,
    giftMessage: "",
    giftRecipientName: "",
    giftRecipientEmail: "",
    hidePrice: false,
  });
  const [discounts, setDiscounts] = useState<CheckoutDiscountState>(
    DEFAULT_CHECKOUT_DISCOUNT_STATE
  );
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
  });

  // Disable checkout button if cart is empty
  const isCheckoutDisabled = cart.items.length === 0 || isLoading;

  // Fetch CSRF token on mount
  const fetchCsrfToken = useCallback(async () => {
    try {
      const response = await fetch('/api/csrf');
      const data = await response.json();
      if (data.token) {
        setCsrfToken(data.token);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to fetch CSRF token:', error);
      }
    }
  }, []);

  useEffect(() => {
    fetchCsrfToken();
  }, [fetchCsrfToken]);

  const handleDiscountChange = useCallback(
    (nextDiscounts: CheckoutDiscountState) => {
      setDiscounts(nextDiscounts);
      onDiscountChange?.(nextDiscounts);
    },
    [onDiscountChange]
  );

  // Clear form errors when input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value
    }));
    
    // Clear error for this field
    if (formErrors[id]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    const errors: FormErrors = {};
    
    // Email validation
    if (!formData.email) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email is invalid";
    }
    
    // Name validation
    if (!formData.firstName) errors.firstName = "First name is required";
    if (!formData.lastName) errors.lastName = "Last name is required";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    
    // Validate form before submission
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }
    
    setIsLoading(true);
    setError(null);

    try {
      // Create order in the database
      const orderData = {
        ...formData,
        items: cart.items,
        total: cartTotal.raw,
        // Gift options
        isGift: giftOptions.isGift,
        giftMessage: giftOptions.giftMessage,
        giftRecipientName: giftOptions.giftRecipientName,
        giftRecipientEmail: giftOptions.giftRecipientEmail,
        hidePrice: giftOptions.hidePrice,
        loyaltyPointsToRedeem: discounts.loyaltyPointsToRedeem,
        giftCardCode: discounts.giftCardCode,
        giftCardAmount: discounts.giftCardAmount,
      };

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (csrfToken) {
        headers["X-CSRF-Token"] = csrfToken;
      }

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers,
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || errorData.error || "Failed to create order");
      }

      // Get the Stripe session URL from the response
      const { sessionUrl } = await response.json();

      if (sessionUrl) {
        // Redirect to Stripe Checkout — cart stays intact until payment succeeds.
        // The order-confirmation page (or webhook) clears the cart after payment.
        window.location.href = sessionUrl;
      } else {
        throw new Error("No checkout session URL returned");
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Error submitting form:", error);
      }
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const field = (
    id: "email" | "firstName" | "lastName",
    label: string,
    props: React.ComponentProps<typeof Input>
  ) => (
    <div>
      <Label htmlFor={id} id={`${id}-label`}>
        {label}
      </Label>
      <Input
        name={id}
        id={id}
        value={formData[id]}
        onChange={handleChange}
        disabled={isLoading}
        className="mt-1.5"
        aria-invalid={!!formErrors[id]}
        aria-describedby={formErrors[id] ? `${id}-error` : undefined}
        required
        {...props}
      />
      {formErrors[id] && (
        <p className="mt-1.5! text-base font-semibold text-destructive" id={`${id}-error`} role="alert">
          {formErrors[id]}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5" aria-label="Checkout form">
      {error && (
        <div
          className="rounded-md border-2 border-destructive p-4 font-semibold text-destructive"
          role="alert"
          aria-live="assertive"
        >
          {error}
        </div>
      )}

      {field("email", "Email", { type: "email", autoComplete: "email", spellCheck: false })}
      <div className="grid gap-5 sm:grid-cols-2">
        {field("firstName", "First name", { type: "text", autoComplete: "given-name" })}
        {field("lastName", "Last name", { type: "text", autoComplete: "family-name" })}
      </div>

      {/* A PDF has no gift card to print and no parcel to hide a price in. */}
      {!downloadsOnly && (
        <GiftOptions value={giftOptions} onChange={setGiftOptions} disabled={isLoading} />
      )}

      <DiscountSection
        cartTotal={cartTotal.raw}
        disabled={isLoading}
        onDiscountChange={handleDiscountChange}
      />

      <div>
        <Button
          type="submit"
          size="lg"
          disabled={isCheckoutDisabled}
          className="w-full"
          aria-busy={isLoading}
        >
          {isLoading ? "Opening the payment page…" : "Pay with Stripe"}
        </Button>
        <p className="mt-3! text-base text-muted-foreground">
          {downloadsOnly
            ? "You pay on Stripe\u2019s secure page, and your guides download right after."
            : "You enter your address and pay on Stripe\u2019s secure page. Guides download right after payment; printed items are made to order and usually ship within 2\u20135 business days."}
        </p>
        {backToCart && (
          <Link
            href="/cart"
            aria-disabled={isLoading}
            className={isLoading ? "link tap pointer-events-none mt-3 opacity-50" : "link tap mt-3 font-semibold"}
          >
            Back to cart
          </Link>
        )}
      </div>
    </form>
  );
}
