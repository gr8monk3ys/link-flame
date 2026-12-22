import { ReferralDashboard } from "@/components/referrals/ReferralDashboard";
import { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Your referral code",
  description: "Your Link Flame referral code and link.",
};

export default function ReferralsPage() {
  return <ReferralDashboard />;
}
