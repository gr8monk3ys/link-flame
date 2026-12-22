'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { toast } from 'sonner';
import { AccountSpinner, BackLink, Notice, SignInNeeded } from '@/components/account/AccountParts';
import { Button } from '@/components/ui/button';
import { SubscriptionCard } from './SubscriptionCard';
import {
  SubscriptionStatus,
  SubscriptionFrequency,
} from '@/lib/subscriptions';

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

type FilterStatus = 'all' | SubscriptionStatus;

const filterOptions: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: 'All subscriptions' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'PAUSED', label: 'Paused' },
  { value: 'PAYMENT_FAILED', label: 'Payment failed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function SubscriptionDashboard() {
  const { data: session, status: authStatus } = useSession();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<FilterStatus>('all');

  const fetchSubscriptions = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const response = await fetch(`/api/subscriptions${params}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to load subscriptions');
      }

      const data = await response.json();
      setSubscriptions(data.data || []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load subscriptions');
      setSubscriptions([]);
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    if (authStatus === 'authenticated') {
      fetchSubscriptions();
    } else if (authStatus === 'unauthenticated') {
      setIsLoading(false);
    }
  }, [authStatus, fetchSubscriptions]);

  if (authStatus === 'loading') return <AccountSpinner />;
  if (!session) return <SignInNeeded to="see your subscriptions" callbackUrl="/account/subscriptions" />;

  const hasAny = subscriptions.length > 0 || filter !== 'all';

  return (
    <div className="pb-20">
      <BackLink />
      <h1>Your subscriptions</h1>

      {hasAny && (
        <>
          <p className="mt-4! max-w-2xl text-lg">
            Skip a delivery, pause or cancel at any time. There is no commitment and no cancellation fee.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-3 font-bold">
              Show
              <select
                name="subscriptionFilter"
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterStatus)}
                className="input-field h-11 rounded-md px-3 font-normal"
              >
                {filterOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <Button variant="ghost" onClick={fetchSubscriptions} disabled={isLoading}>
              Refresh
            </Button>
          </div>
        </>
      )}

      {isLoading ? (
        <AccountSpinner />
      ) : subscriptions.length > 0 ? (
        <ul className="mt-6 divide-y-2 divide-foreground border-y-2 border-foreground">
          {subscriptions.map((subscription) => (
            <SubscriptionCard key={subscription.id} subscription={subscription} onUpdate={fetchSubscriptions} />
          ))}
        </ul>
      ) : filter === 'all' ? (
        <Notice
          as="h2"
          art="set"
          title="Nothing to renew"
          className="mt-6"
          action={
            <Button asChild size="lg">
              <Link href="/products">See the guides</Link>
            </Button>
          }
        >
          You have no subscriptions. A guide is a one-time purchase, so you pay once and keep it.
        </Notice>
      ) : (
        <p className="text-lg">No subscriptions with that status.</p>
      )}
    </div>
  );
}

export default SubscriptionDashboard;
