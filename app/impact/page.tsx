import { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getCatalogImpact, getCommunityImpact } from "@/lib/impact";
import { formatNumber } from "@/lib/utils";

// Reads live impact data; must not be statically rendered at build time
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/impact" },
  title: "Our Environmental Impact",
  description:
    "What our products have replaced so far, counted from real orders, and how we count it. Where the number is zero, we show the zero.",
  openGraph: {
    title: "Our Environmental Impact",
    description:
      "Measured, not promised: what we have counted, and how.",
  },
};

const STEPS = [
  {
    title: "A product gets a figure",
    body: "For example, how many disposable items one reusable replaces in a year of normal use. A product with no measured figure adds nothing.",
  },
  {
    title: "Someone signed in buys it",
    body: "When the order is paid, each product's figure is multiplied by how many were bought.",
  },
  {
    title: "It goes on two totals",
    body: "One in that person's account, and the shared one on this page. Guest orders are not counted.",
  },
];

interface Metric {
  slug: string;
  name: string;
  unit: string;
  value: number;
}

function Figures({ metrics }: { metrics: Metric[] }) {
  return (
    <dl className="mt-9 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
      {metrics.slice(0, 4).map((metric) => (
        <div key={metric.slug} className="flex flex-col-reverse justify-end">
          <dt className="mt-1">
            <span className="block font-bold">{metric.unit}</span>
            <span className="block">{metric.name}</span>
          </dt>
          <dd data-voice="display" className="font-display text-6xl leading-none">
            {formatNumber(Math.round(metric.value))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default async function ImpactPage() {
  // null means the read failed, which is not the same as zero.
  const [catalog, community] = await Promise.all([
    getCatalogImpact().catch(() => null),
    getCommunityImpact().catch(() => null),
  ]);

  const counted = community
    ?.filter((metric) => metric.totalValue > 0)
    .map((metric) => ({ ...metric, value: metric.totalValue }));
  const perYear = (catalog ?? []).map((metric) => ({ ...metric, value: metric.total }));

  return (
    <div>
      <section className="grid gap-6 pb-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:pb-16">
        <h1>What our customers have replaced so far</h1>
        <p className="mt-0! text-lg text-muted-foreground lg:pt-3">
          We do not publish numbers we cannot stand behind. Every figure here is measured for one
          product, or added up from paid orders.
        </p>
      </section>

      <section aria-labelledby="community-impact-heading" className="bleed tone-yellow">
        {counted && counted.length > 0 ? (
          <div className="py-14 lg:py-20">
            <h2 id="community-impact-heading">Added up from paid orders</h2>
            <Figures metrics={counted} />
          </div>
        ) : (
          <div className="grid items-center gap-x-16 gap-y-2 py-12 sm:grid-cols-[auto_1fr] lg:gap-x-24 lg:py-14">
            <p
              aria-hidden="true"
              data-voice="display"
              className="font-display text-[clamp(11rem,28vw,24rem)] leading-[0.8]"
            >
              {counted ? "0" : "?"}
            </p>
            <div>
              <h2 id="community-impact-heading">
                {counted ? "Zero. We have not counted anything yet." : "The count did not load"}
              </h2>
              <p className="mt-4 max-w-md text-lg">
                {!counted
                  ? "We could not read the totals just now. Reload the page to try again."
                  : perYear.length > 0
                    ? "No one has bought a product with a measured figure while signed in. The number moves when someone does."
                    : "None of our products has a measured yearly figure. A guide only saves something if you act on it, and we cannot see that from here."}
              </p>
            </div>
          </div>
        )}
      </section>

      {perYear.length > 0 && (
        <section aria-labelledby="catalog-impact-heading" className="pt-16 lg:pt-20">
          <h2 id="catalog-impact-heading">What one of each product would replace in a year</h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Each product&rsquo;s own yearly figure, against the single-use thing it stands in
            for, added together.
          </p>
          <Figures metrics={perYear} />
        </section>
      )}

      <section aria-labelledby="methodology-heading" className="py-16 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
          <div>
            <h2 id="methodology-heading">How the count works</h2>
            <p className="mt-4 text-muted-foreground">
              Nothing is projected, scaled up from a pilot or borrowed from an industry average.
            </p>
            <p className="mt-4 text-muted-foreground">
              If you are signed in, your own total is in{" "}
              <Link href="/account/impact" className="link text-foreground">
                your account
              </Link>
              .
            </p>
          </div>
          <ol className="border-t-2 border-foreground">
            {STEPS.map((step) => (
              <li key={step.title} className="border-b border-border py-6">
                <h3>{step.title}</h3>
                <p className="mt-2! max-w-xl text-lg text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Button asChild size="lg">
            <Link href="/swaps">Find something to replace</Link>
          </Button>
          <Link href="/sustainability" className="link tap font-bold">
            What we do, and what we do not do yet
          </Link>
        </div>
      </section>
    </div>
  );
}
