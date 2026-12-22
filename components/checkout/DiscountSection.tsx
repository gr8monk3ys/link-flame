"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { formatPrice, formatNumber } from "@/lib/utils";
import { toast } from "sonner";

export interface CheckoutDiscountState {
  loyaltyPointsToRedeem?: number;
  loyaltyDiscountAmount: number;
  giftCardCode?: string;
  giftCardAmount?: number;
  totalDiscount: number;
}

export const DEFAULT_CHECKOUT_DISCOUNT_STATE: CheckoutDiscountState = {
  loyaltyPointsToRedeem: undefined,
  loyaltyDiscountAmount: 0,
  giftCardCode: undefined,
  giftCardAmount: undefined,
  totalDiscount: 0,
};

interface DiscountSectionProps {
  cartTotal: number;
  disabled?: boolean;
  onDiscountChange: (discounts: CheckoutDiscountState) => void;
}

const roundCurrency = (value: number) => Math.round(value * 100) / 100;

export function DiscountSection({
  cartTotal,
  disabled = false,
  onDiscountChange,
}: DiscountSectionProps) {
  const [availablePoints, setAvailablePoints] = useState(0);
  const [loyaltyPointsToRedeem, setLoyaltyPointsToRedeem] = useState(0);
  const [giftCardCodeInput, setGiftCardCodeInput] = useState("");
  const [appliedGiftCardCode, setAppliedGiftCardCode] = useState<string | null>(null);
  const [giftCardBalance, setGiftCardBalance] = useState(0);
  const [giftCardAmount, setGiftCardAmount] = useState(0);
  const [giftCardLoading, setGiftCardLoading] = useState(false);
  const [giftCardError, setGiftCardError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadLoyaltyBalance = async () => {
      try {
        const response = await fetch("/api/loyalty/balance");
        if (!response.ok) {
          return;
        }

        const payload = await response.json();
        const points = Number(payload?.data?.availablePoints ?? 0);
        if (!cancelled) {
          setAvailablePoints(Number.isFinite(points) ? points : 0);
        }
      } catch {
        // Optional feature in checkout; no hard failure.
      }
    };

    void loadLoyaltyBalance();
    return () => {
      cancelled = true;
    };
  }, []);

  // A couple of Math calls on primitives: cheaper than useMemo's dependency
  // bookkeeping (react-best-practices 5.3).
  const maxRedeemablePoints = Math.max(0, Math.min(availablePoints, Math.floor(cartTotal * 100)));

  useEffect(() => {
    if (loyaltyPointsToRedeem > maxRedeemablePoints) {
      setLoyaltyPointsToRedeem(maxRedeemablePoints);
    }
  }, [loyaltyPointsToRedeem, maxRedeemablePoints]);

  const loyaltyDiscountAmount = roundCurrency(loyaltyPointsToRedeem / 100);
  const maxGiftCardUsable = roundCurrency(Math.max(0, cartTotal - loyaltyDiscountAmount));
  const normalizedGiftCardAmount = appliedGiftCardCode
    ? roundCurrency(Math.min(giftCardAmount, giftCardBalance, maxGiftCardUsable))
    : 0;
  const totalDiscount = roundCurrency(
    Math.min(cartTotal, loyaltyDiscountAmount + normalizedGiftCardAmount)
  );

  useEffect(() => {
    if (appliedGiftCardCode && normalizedGiftCardAmount !== giftCardAmount) {
      setGiftCardAmount(normalizedGiftCardAmount);
    }
  }, [appliedGiftCardCode, giftCardAmount, normalizedGiftCardAmount]);

  useEffect(() => {
    onDiscountChange({
      loyaltyPointsToRedeem: loyaltyPointsToRedeem > 0 ? loyaltyPointsToRedeem : undefined,
      loyaltyDiscountAmount: loyaltyDiscountAmount > 0 ? loyaltyDiscountAmount : 0,
      giftCardCode: appliedGiftCardCode || undefined,
      giftCardAmount: normalizedGiftCardAmount > 0 ? normalizedGiftCardAmount : undefined,
      totalDiscount,
    });
  }, [
    appliedGiftCardCode,
    loyaltyDiscountAmount,
    loyaltyPointsToRedeem,
    normalizedGiftCardAmount,
    onDiscountChange,
    totalDiscount,
  ]);

  const applyGiftCard = async () => {
    const trimmedCode = giftCardCodeInput.trim();
    if (!trimmedCode) {
      setGiftCardError("Enter a gift card code.");
      return;
    }

    setGiftCardLoading(true);
    setGiftCardError(null);

    try {
      const response = await fetch(
        `/api/gift-cards/${encodeURIComponent(trimmedCode)}`
      );
      const payload = await response.json();

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.error?.message || "Gift card is not valid.");
      }

      const card = payload.data;
      if (!card?.isValid) {
        throw new Error(card?.validationMessage || "Gift card is not valid.");
      }

      const balance = Number(card.balance ?? 0);
      if (!Number.isFinite(balance) || balance <= 0) {
        throw new Error("Gift card has no remaining balance.");
      }

      const initialAmount = roundCurrency(Math.min(balance, maxGiftCardUsable));
      setAppliedGiftCardCode(card.code || trimmedCode);
      setGiftCardBalance(balance);
      setGiftCardAmount(initialAmount);
      setGiftCardError(null);
      toast.success("Gift card applied.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to apply gift card.";
      setGiftCardError(message);
      toast.error(message);
    } finally {
      setGiftCardLoading(false);
    }
  };

  const clearGiftCard = () => {
    setAppliedGiftCardCode(null);
    setGiftCardBalance(0);
    setGiftCardAmount(0);
    setGiftCardError(null);
  };

  return (
    <div className="space-y-5">
      {availablePoints > 0 && (
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <Label htmlFor="loyalty-points-slider">Loyalty points</Label>
            <span>{formatNumber(availablePoints)} available</span>
          </div>
          <Slider
            id="loyalty-points-slider"
            thumbLabel="Loyalty points to redeem"
            className="mt-3"
            disabled={disabled || maxRedeemablePoints <= 0}
            min={0}
            max={maxRedeemablePoints}
            step={100}
            value={[loyaltyPointsToRedeem]}
            onValueChange={(value) => {
              setLoyaltyPointsToRedeem(value[0] ?? 0);
            }}
          />
          <p className="mt-2! text-base text-muted-foreground">
            Use {formatNumber(loyaltyPointsToRedeem)} points for {formatPrice(loyaltyDiscountAmount)} off
          </p>
        </div>
      )}

      {appliedGiftCardCode ? (
        <div className="rounded-md bg-muted p-4">
          <p className="font-bold">Gift card {appliedGiftCardCode}</p>
          <p className="mt-0.5! text-base">{formatPrice(giftCardBalance)} left on it</p>
          <Label htmlFor="gift-card-amount" className="mt-3 block">
            Amount to use
          </Label>
          <div className="mt-1.5 flex gap-2">
            <Input inputMode="decimal" name="giftCardAmount" autoComplete="off"
              id="gift-card-amount"
              type="number"
              min={0}
              step={0.01}
              max={Math.min(giftCardBalance, maxGiftCardUsable)}
              value={giftCardAmount}
              disabled={disabled}
              onChange={(event) =>
                setGiftCardAmount(Number(event.target.value || 0))
              }
            />
            <Button type="button" variant="outline" disabled={disabled} onClick={clearGiftCard}>
              Remove<span className="sr-only"> gift card</span>
            </Button>
          </div>
        </div>
      ) : (
        <details className="group" open={giftCardError ? true : undefined}>
          <summary className="link tap cursor-pointer list-none font-semibold [&::-webkit-details-marker]:hidden">
            I have a gift card
          </summary>
          <div className="mt-3">
            <Label htmlFor="gift-card-code">Gift card</Label>
            <div className="mt-1.5 flex gap-2">
              <Input name="giftCardCodeInput" autoComplete="off" spellCheck={false}
                id="gift-card-code"
                placeholder="XXXX-XXXX-XXXX-XXXX"
                value={giftCardCodeInput}
                disabled={disabled}
                aria-invalid={!!giftCardError}
                aria-describedby={giftCardError ? "gift-card-error" : undefined}
                onChange={(event) => setGiftCardCodeInput(event.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                disabled={disabled || giftCardLoading}
                onClick={applyGiftCard}
              >
                {giftCardLoading ? "Applying…" : "Apply"}
              </Button>
            </div>
            {giftCardError && (
              <p id="gift-card-error" className="mt-1.5! text-base font-semibold text-destructive" role="alert">
                {giftCardError}
              </p>
            )}
          </div>
        </details>
      )}

      {totalDiscount > 0 && (
        <p className="flex justify-between gap-4 font-bold">
          Taken off <span className="tabular-nums">{formatPrice(totalDiscount)}</span>
        </p>
      )}
    </div>
  );
}
