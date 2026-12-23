'use client';

import { useState } from 'react';
import { FrequencySelector } from './FrequencySelector';
import {
  SubscriptionFrequency,
  calculateDiscountedPrice,
  getDiscountForFrequency,
} from '@/lib/subscriptions';
import { formatPrice } from '@/lib/utils';

interface SubscribeOptionProps {
  originalPrice: number;
  productTitle: string;
  isSubscribable?: boolean;
  onSubscriptionChange: (isSubscription: boolean, frequency: SubscriptionFrequency | null) => void;
  defaultFrequency?: SubscriptionFrequency;
}

export function SubscribeOption({
  originalPrice,
  productTitle,
  isSubscribable = true,
  onSubscriptionChange,
  defaultFrequency = 'MONTHLY',
}: SubscribeOptionProps) {
  const [isSubscription, setIsSubscription] = useState(false);
  const [frequency, setFrequency] = useState<SubscriptionFrequency>(defaultFrequency);

  // If product is not subscribable, don't render anything
  if (!isSubscribable) {
    return null;
  }

  const handleSubscriptionToggle = (enabled: boolean) => {
    setIsSubscription(enabled);
    onSubscriptionChange(enabled, enabled ? frequency : null);
  };

  const handleFrequencyChange = (newFrequency: SubscriptionFrequency) => {
    setFrequency(newFrequency);
    if (isSubscription) {
      onSubscriptionChange(true, newFrequency);
    }
  };

  const discountedPrice = calculateDiscountedPrice(originalPrice, frequency);
  const discountPercent = getDiscountForFrequency(frequency);

  const options = [
    { value: false, label: 'Buy it once', price: originalPrice, note: null },
    { value: true, label: 'Subscribe', price: discountedPrice, note: `${discountPercent}% off each delivery` },
  ];

  return (
    <fieldset className="mt-6 rounded-md border-2 border-foreground px-4 pb-4 sm:px-5" aria-label={`How to buy ${productTitle}`}>
      <legend className="px-1 font-bold">How do you want to buy it?</legend>
      <div className="divide-y divide-border">
        {options.map((option) => (
          <label key={option.label} className="flex min-h-11 cursor-pointer items-center gap-3 py-3">
            <input
              type="radio"
              name="purchase-type"
              checked={isSubscription === option.value}
              onChange={() => handleSubscriptionToggle(option.value)}
              className="size-5 shrink-0 accent-foreground"
            />
            <span className="flex-1">
              <span className="block font-bold">{option.label}</span>
              {option.note && <span className="block text-muted-foreground">{option.note}</span>}
            </span>
            <span className="font-bold tabular-nums">{formatPrice(option.price)}</span>
          </label>
        ))}
      </div>
      {isSubscription && (
        <div className="border-t border-border pt-4">
          <FrequencySelector selectedFrequency={frequency} onFrequencyChange={handleFrequencyChange} />
          <p className="mt-3! text-muted-foreground">Skip, pause or cancel at any time.</p>
        </div>
      )}
    </fieldset>
  );
}

export default SubscribeOption;
