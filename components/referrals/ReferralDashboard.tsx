"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { AccountSpinner, BackLink, Notice, SignInNeeded } from "@/components/account/AccountParts";
import { ReferralShareCard } from "./ReferralShareCard";
import { Button } from "@/components/ui/button";
import { formatDate, formatNumber } from "@/lib/utils";

interface ReferralStats {
  referralCode: string | null;
  totalReferred: number;
  pendingReferrals: number;
  completedReferrals: number;
  totalPointsEarned: number;
  referralLink: string;
  rewardPointsPerReferral: number;
  discountPercentForReferee: number;
}

interface ReferralItem {
  id: string;
  refereeName: string;
  status: string;
  statusLabel: string;
  rewardPoints: number;
  discountApplied: number | null;
  createdAt: string;
  completedAt: string | null;
}

export function ReferralDashboard() {
  const { data: session, status: sessionStatus } = useSession();
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [referrals, setReferrals] = useState<ReferralItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      fetchData();
    }
  }, [sessionStatus]);

  async function fetchData() {
    setLoading(true);
    setError(null);

    try {
      // Fetch stats and referrals in parallel
      const [statsRes, referralsRes] = await Promise.all([
        fetch("/api/referrals/stats"),
        fetch("/api/referrals/list"),
      ]);

      if (!statsRes.ok || !referralsRes.ok) {
        throw new Error("Couldn’t load your referrals. Refresh the page to try again.");
      }

      const [statsData, referralsData] = await Promise.all([
        statsRes.json(),
        referralsRes.json(),
      ]);

      setStats(statsData.data);
      setReferrals(referralsData.data || []);
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Failed to fetch referral data:", err);
      }
      setError("Failed to load referral data. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // `loading` only clears after an authenticated fetch; without the status
  // check a signed-out visitor never reached the sign-in notice below.
  if (sessionStatus === "loading" || (sessionStatus === "authenticated" && loading)) {
    return <AccountSpinner />;
  }

  if (!session) {
    return <SignInNeeded to="see your referral code" callbackUrl="/account/referrals" />;
  }

  if (error || !stats) {
    return (
      <div className="pb-20">
        <Notice
          art="burnt"
          title="Your code did not load"
          action={
            <Button size="lg" onClick={fetchData}>
              Try again
            </Button>
          }
        >
          <span role="alert">Something went wrong on our side.</span>
        </Notice>
      </div>
    );
  }

  return (
    <div className="pb-20">
      <BackLink />
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <h1>Your referral code</h1>
          <p className="mt-4! text-lg">
            <strong>Checkout does not take referral codes yet.</strong> A friend who uses yours gets no discount, and
            you get no points for it. The code is yours to keep for when it does.
          </p>
        </div>
        <ReferralShareCard referralCode={stats.referralCode || ""} referralLink={stats.referralLink} />
      </div>

      {referrals.length > 0 && (
        <section aria-labelledby="friends-heading" className="pt-14">
          <h2 id="friends-heading">Friends who used it</h2>
          <p className="mt-3! text-lg text-muted-foreground">
            {formatNumber(stats.totalReferred)} so far, {formatNumber(stats.completedReferrals)} with a first order.{" "}
            {formatNumber(stats.totalPointsEarned)} points earned.
          </p>
          <ul className="mt-5 divide-y divide-border border-y-2 border-foreground">
            {referrals.map((referral) => (
              <li key={referral.id} className="flex items-baseline justify-between gap-6 py-4">
                <span className="min-w-0">
                  <span className="block wrap-break-word text-lg font-bold">{referral.refereeName}</span>
                  <span className="block text-muted-foreground">{formatDate(referral.createdAt, "long")}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-bold">{referral.statusLabel}</span>
                  {referral.status === "REWARDED" && (
                    <span className="block text-muted-foreground">+{referral.rewardPoints} points</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
