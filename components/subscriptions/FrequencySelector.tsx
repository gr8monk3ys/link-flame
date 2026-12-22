'use client';

import {
  SubscriptionFrequency,
  FREQUENCY_LABELS,
  SUBSCRIPTION_DISCOUNTS,
} from '@/lib/subscriptions';
import { cn } from '@/lib/utils';

interface FrequencySelectorProps {
  selectedFrequency: SubscriptionFrequency;
  onFrequencyChange: (frequency: SubscriptionFrequency) => void;
  /** Keep the label for screen readers only. */
  compact?: boolean;
}

export function FrequencySelector({
  selectedFrequency,
  onFrequencyChange,
  compact = false,
}: FrequencySelectorProps) {
  return (
    <div className="w-full">
      <label htmlFor="frequency-select" className={cn(compact ? 'sr-only' : 'mb-2 block font-bold')}>
        Delivery frequency
      </label>
      <select
        name="selectedFrequency"
        id="frequency-select"
        value={selectedFrequency}
        onChange={(e) => onFrequencyChange(e.target.value as SubscriptionFrequency)}
        className="input-field h-11 w-full rounded-md px-3"
      >
        {(Object.keys(FREQUENCY_LABELS) as SubscriptionFrequency[]).map((frequency) => (
          <option key={frequency} value={frequency}>
            {FREQUENCY_LABELS[frequency]}, {SUBSCRIPTION_DISCOUNTS[frequency]}% off
          </option>
        ))}
      </select>
    </div>
  );
}

export default FrequencySelector;
