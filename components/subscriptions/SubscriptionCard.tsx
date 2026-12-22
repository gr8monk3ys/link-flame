'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { ProductThumb } from '@/components/matchbox/ProductThumb';
import { Button } from '@/components/ui/button';
import {
  SubscriptionFrequency,
  SubscriptionStatus,
  FREQUENCY_LABELS,
  calculateSubscriptionTotal,
} from '@/lib/subscriptions';
import { formatPrice } from '@/lib/utils';

interface SubscriptionItem {
  id: string;
  quantity: number;
  priceAtSubscription: number;
  discountPercent: number;
  product: {
    id: string;
    title: string;
    image: string;
    price: number;
    salePrice: number | null;
  };
  variant: {
    id: string;
    sku: string | null;
    size: string | null;
    color: string | null;
    colorCode: string | null;
    material: string | null;
    image: string | null;
  } | null;
}

interface Subscription {
  id: string;
  visibleId: string;
  status: SubscriptionStatus;
  frequency: SubscriptionFrequency;
  nextDeliveryDate: string;
  lastDeliveryDate: string | null;
  skipNextDelivery: boolean;
  createdAt: string;
  items: SubscriptionItem[];
}

interface SubscriptionCardProps {
  subscription: Subscription;
  onUpdate?: () => void;
}

const statusLabels: Record<SubscriptionStatus, string> = {
  PENDING: 'Pending checkout',
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  PAYMENT_FAILED: 'Payment failed',
  CANCELLED: 'Cancelled',
};

export function SubscriptionCard({ subscription, onUpdate }: SubscriptionCardProps) {
  const [isLoading, setIsLoading] = useState(false);

  const getCsrfToken = async () => {
    const response = await fetch('/api/csrf', { cache: 'no-store' });
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    return typeof data?.token === 'string' ? data.token : null;
  };

  // Memoize subscription total calculation to avoid recalculating on every render
  const totals = useMemo(
    () => calculateSubscriptionTotal(subscription.items),
    [subscription.items]
  );
  const nextDeliveryDate = new Date(subscription.nextDeliveryDate);
  const isActive = subscription.status === 'ACTIVE';
  const isPaused = subscription.status === 'PAUSED';
  const isPending = subscription.status === 'PENDING';
  const isPaymentFailed = subscription.status === 'PAYMENT_FAILED';
  const isCancelled = subscription.status === 'CANCELLED';

  const handlePauseResume = async () => {
    setIsLoading(true);
    try {
      const csrfToken = await getCsrfToken();
      const newStatus = isActive ? 'PAUSED' : 'ACTIVE';
      const response = await fetch(`/api/subscriptions/${subscription.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to update subscription');
      }

      toast.success(isActive ? 'Subscription paused' : 'Subscription resumed');
      onUpdate?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update subscription');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkipDelivery = async () => {
    setIsLoading(true);
    try {
      const csrfToken = await getCsrfToken();
      const response = await fetch(`/api/subscriptions/${subscription.id}/skip`, {
        method: 'POST',
        headers: {
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to skip delivery');
      }

      toast.success('Next delivery skipped');
      onUpdate?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to skip delivery');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this subscription? You can subscribe again at any time.')) {
      return;
    }

    setIsLoading(true);
    try {
      const csrfToken = await getCsrfToken();
      const response = await fetch(`/api/subscriptions/${subscription.id}`, {
        method: 'DELETE',
        headers: {
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to cancel subscription');
      }

      toast.success('Subscription cancelled');
      onUpdate?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to cancel subscription');
    } finally {
      setIsLoading(false);
    }
  };

  const handleManageBilling = async () => {
    setIsLoading(true);
    try {
      const csrfToken = await getCsrfToken();
      const response = await fetch(`/api/subscriptions/${subscription.id}/portal`, {
        method: 'POST',
        headers: {
          ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to open billing portal');
      }

      const sessionUrl = data?.data?.sessionUrl;
      if (!sessionUrl) {
        throw new Error('Billing portal session URL is missing');
      }

      window.location.href = sessionUrl;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to open billing portal');
    } finally {
      setIsLoading(false);
    }
  };

  const nextDelivery = nextDeliveryDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const headingId = `subscription-${subscription.id}`;

  return (
    <li className="grid gap-x-16 gap-y-6 py-8 lg:grid-cols-[1.7fr_1fr]" aria-labelledby={headingId}>
      <div>
        <h2 id={headingId} className="text-card-title">
          {FREQUENCY_LABELS[subscription.frequency]}
        </h2>
        <p className="mt-1! text-lg">
          <strong>{statusLabels[subscription.status]}.</strong>{' '}
          {isActive && `Next delivery ${nextDelivery}.`}
          {isPaused && 'Resume it to continue deliveries.'}
          {isPending && 'Complete checkout to activate this subscription.'}
          {isPaymentFailed && 'Update your billing details to resume deliveries.'}
        </p>
        <ul className="mt-4 divide-y divide-border">
          {subscription.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-3">
              <ProductThumb
                title={item.product.title}
                image={item.variant?.image || item.product.image}
                className="w-16"
              />
              <div className="min-w-0 flex-1">
                <Link href={`/products/${item.product.id}`} className="quiet-link tap font-bold">
                  {item.product.title}
                </Link>
                {item.variant && (
                  <p className="mt-0! text-muted-foreground">
                    {[item.variant.size, item.variant.color, item.variant.material].filter(Boolean).join(', ')}
                  </p>
                )}
              </div>
              <p className="mt-0! text-right tabular-nums">
                {item.quantity} at {formatPrice(item.priceAtSubscription * (1 - item.discountPercent / 100))}
                <s className="block text-muted-foreground">{formatPrice(item.priceAtSubscription)}</s>
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <dl className="tabular-nums">
          <div className="flex justify-between gap-4 py-1">
            <dt>Subtotal</dt>
            <dd>{formatPrice(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4 py-1">
            <dt>Subscriber discount</dt>
            <dd>-{formatPrice(totals.totalDiscount)}</dd>
          </div>
          <div className="mt-2 flex justify-between gap-4 border-t-2 border-foreground pt-3 text-lg font-bold">
            <dt>Each delivery</dt>
            <dd>{formatPrice(totals.total)}</dd>
          </div>
        </dl>
        {!isCancelled && (
          <div className="mt-5 flex flex-wrap gap-3">
            {isPaused && (
              <Button onClick={handlePauseResume} disabled={isLoading}>
                Resume
              </Button>
            )}
            {isPaymentFailed && (
              <Button onClick={handleManageBilling} disabled={isLoading}>
                Update billing
              </Button>
            )}
            {isActive && (
              <>
                <Button variant="outline" onClick={handleSkipDelivery} disabled={isLoading}>
                  Skip next delivery
                </Button>
                <Button variant="outline" onClick={handlePauseResume} disabled={isLoading}>
                  Pause
                </Button>
              </>
            )}
            {(isActive || isPaused) && (
              <Button variant="outline" onClick={handleManageBilling} disabled={isLoading}>
                Update billing
              </Button>
            )}
            <Button variant="destructive" onClick={handleCancel} disabled={isLoading}>
              Cancel
            </Button>
          </div>
        )}
        <p className="mt-4! text-muted-foreground">
          Subscription <span translate="no">{subscription.visibleId}</span>
        </p>
      </div>
    </li>
  );
}

export default SubscriptionCard;
