import type { Metadata } from "next";
import { LoyaltyDashboard } from "@/components/loyalty/LoyaltyDashboard";
import { LOYALTY_CONFIG } from "@/lib/loyalty";

export const metadata: Metadata = {
  title: "Your points",
  robots: { index: false, follow: false },
};

// The levels are read here because lib/loyalty talks to the database.
const LEVELS = Object.values(LOYALTY_CONFIG.tiers).map(({ name, min, multiplier }) => ({ name, min, multiplier }));

export default function LoyaltyPage() {
  return <LoyaltyDashboard levels={LEVELS} />;
}
