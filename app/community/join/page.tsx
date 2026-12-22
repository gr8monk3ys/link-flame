import { Metadata } from "next";
import Link from "next/link";

import { SmallLabel } from "@/components/matchbox/Matchbox";
import { NewsletterSignup } from "@/components/shared/newsletter-signup";
import { Button } from "@/components/ui/button";
import { FREE_GUIDE } from "@/config/free-guide";
import { LOYALTY_CONFIG } from "@/lib/loyalty";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/community/join" },
  title: "Join the Community",
  description:
    "Two ways to join Link Flame: an email when a new guide or checked swap is ready, and an account that earns points on orders.",
};

const { signupBonus, pointsPerDollar, pointsPerDollarDiscount } = LOYALTY_CONFIG;

const ACCOUNT = [
  `${signupBonus} points for signing up, worth ${formatPrice(signupBonus / pointsPerDollarDiscount)} off`,
  `${pointsPerDollar} point for each $1 you spend, and ${pointsPerDollarDiscount} points take $1 off`,
  "Your orders and downloads in one place",
  "A list of saved items",
];

export default function JoinCommunityPage() {
  return (
    <div className="pb-20">
      <section className="grid items-center gap-x-16 gap-y-8 pb-12 sm:grid-cols-[1fr_minmax(0,15rem)] lg:pb-16 lg:pt-6">
        <div>
          <h1>Join by email, or with an account</h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            There is no forum and nothing to pay. There is a mailing list, and there are accounts
            that earn points. Take either one, or both.
          </p>
        </div>
        <SmallLabel art="together" tone="yellow" className="hidden sm:block" />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <section aria-labelledby="email-heading" className="tone-red rounded-md p-6 sm:p-10">
          <h2 id="email-heading">The mailing list</h2>
          <p className="mt-4 max-w-lg text-lg">
            We write when a new guide or a checked swap is ready. There is no fixed schedule, and
            every email has an unsubscribe link.
          </p>
          <NewsletterSignup
            title="Put me on the list"
            description="One field. We ask for nothing else."
            className="mt-8 max-w-lg"
          />
          <p className="mt-8">
            Want {FREE_GUIDE.title}, our free guide, as well?{" "}
            <Link href="/free-guide" className="link font-bold">
              Sign up on its page
            </Link>{" "}
            and download it straight away.
          </p>
        </section>

        <section aria-labelledby="account-heading" className="border-2 border-foreground p-6 sm:p-10">
          <h2 id="account-heading">An account</h2>
          <ul className="mt-5 divide-y divide-border border-y border-border text-lg">
            {ACCOUNT.map((item) => (
              <li key={item} className="py-3">
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button asChild size="lg" variant="outline">
              <Link href="/auth/signup">Create an account</Link>
            </Button>
            <Link href="/auth/signin" className="link tap font-bold">
              Sign in
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
