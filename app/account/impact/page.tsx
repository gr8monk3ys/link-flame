"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { AccountSpinner, BackLink, SignInNeeded } from "@/components/account/AccountParts";
import { guidesOnly, hasLiveDownloads, type OrderSummary } from "@/components/account/orders";
import { SmallLabel } from "@/components/matchbox/Matchbox";
import { isGuideImage } from "@/components/matchbox/labels";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/utils";

/**
 * Two plain counts from the shopper's own paid orders. There is no waste,
 * water or carbon figure here on purpose: the per-product factors in the
 * database have no source, and nothing we sell is planted, offset or donated.
 */
function countOrders(orders: OrderSummary[]) {
  const paid = orders.filter((order) => hasLiveDownloads(order.status));
  return {
    guides: paid
      .flatMap((order) => order.items)
      .filter((item) => isGuideImage(item.product.image))
      .reduce((sum, item) => sum + item.quantity, 0),
    parcels: paid.filter((order) => !guidesOnly(order) && order.shippingStatus !== "cancelled").length,
  };
}

export default function AccountImpactPage() {
  const { data: session, status } = useSession();
  const isSignedIn = !!session;
  const [counts, setCounts] = useState<ReturnType<typeof countOrders> | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const response = await fetch("/api/orders?limit=50");
      if (!response.ok) throw new Error(`Orders answered ${response.status}`);
      setCounts(countOrders((await response.json()).data ?? []));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    if (isSignedIn) load();
  }, [isSignedIn, load]);

  if (status === "loading") return <AccountSpinner />;
  if (!isSignedIn) return <SignInNeeded to="see your impact" callbackUrl="/account/impact" />;

  return (
    <div className="pb-20">
      <section className="bleed tone-red -mt-8">
        <div className="py-10 lg:py-14">
          <BackLink />
          <h1>Your impact, as far as we can count it</h1>
          {failed ? (
            <div className="mt-8" role="alert">
              <p className="text-lg">Your orders did not load, so there is nothing to count yet.</p>
              <Button className="mt-4" onClick={load}>
                Try again
              </Button>
            </div>
          ) : (
            <dl className="mt-8 grid grid-cols-2 gap-6 sm:max-w-2xl" aria-busy={!counts}>
              <Count value={counts?.guides} one="guide bought" many="guides bought" />
              <Count value={counts?.parcels} one="parcel ordered" many="parcels ordered" />
            </dl>
          )}
        </div>
      </section>

      <div className="grid gap-12 pt-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20 lg:pt-16">
        <section aria-labelledby="missing-heading">
          <h2 id="missing-heading">What we cannot tell you</h2>
          <p className="mt-4! text-lg">
            How much waste, water or carbon you saved. That depends on what you change at home, not on what you
            buy from us.
          </p>
          <p className="mt-4! text-lg">
            We also have no published figure we could multiply your orders by. So this page does not print one.
          </p>
        </section>

        <section aria-labelledby="count-heading" className="grid gap-6 sm:grid-cols-[10rem_1fr] sm:gap-8">
          <SmallLabel art="tally" tone="yellow" className="max-w-36 sm:max-w-none sm:self-start" />
          <div>
            <h2 id="count-heading">Count it yourself</h2>
            <p className="mt-4! text-lg">
              Mark one day of trash on our free tally sheet, make one swap, then count another day. The difference
              between the two sheets is a number you can trust.
            </p>
            <Button asChild size="lg" className="mt-6">
              <Link href="/free-guide">Get the tally sheet</Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Count({ value, one, many }: { value?: number; one: string; many: string }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="mt-2 text-lg font-bold">{value === 1 ? one : many}</dt>
      <dd data-voice="display" className="font-display text-display min-h-[0.88em]">
        {value === undefined ? <span className="sr-only">Loading</span> : formatNumber(value)}
      </dd>
    </div>
  );
}
