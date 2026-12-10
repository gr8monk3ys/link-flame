import { ReferralDashboard } from "@/components/referrals/ReferralDashboard";
import { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Referral Program",
  description: "Share your referral code with friends and earn rewards when they make their first purchase.",
};

export default function ReferralsPage() {
  return (
    <div className="container max-w-4xl py-10">
      <ReferralDashboard />
    </div>
  );
}
