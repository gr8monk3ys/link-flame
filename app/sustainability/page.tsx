import type { ReactNode } from "react";
import { Metadata } from "next";
import Link from "next/link";

import { TONE_CLASS, type Tone } from "@/components/matchbox/Matchbox";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/sustainability" },
  title: "Our Sustainability Commitment",
  description:
    "What Link Flame does today to keep waste down, and the goals we are working toward but have not reached.",
  openGraph: {
    title: "Our Sustainability Commitment",
    description:
      "Measured, not promised: what is true today and what we are still working toward.",
  },
};

// Same colours as the evidence on a swap page: teal is what holds up, yellow
// is what does not yet.
const TODAY = [
  {
    title: "Everything we sell is a download",
    body: "Our three guides and the Swap Starter Set are PDFs. Nothing is packed, shipped or stored for them.",
  },
  {
    title: "There is no stock",
    body: "We sell nothing physical, so nothing sits in a warehouse or goes unsold.",
  },
  {
    title: "We sell only our own work",
    body: "We write the guides, and we do not resell other brands. The checked swap pages link to other shops, and any paid link is marked next to it.",
  },
];

const NOT_YET = [
  {
    title: "Giving 1% of sales",
    body: "We want to join 1% for the Planet once the shop has revenue to give. We are not a member, and we have not given anything yet.",
  },
  {
    title: "Certifications",
    body: "We hold none today, including B Corp.",
  },
  {
    title: "Carbon offsets",
    body: "We do not offset any emissions. We want to look into it when we can do it properly.",
  },
];

function Ledger({
  tone,
  title,
  note,
  items,
  children,
}: {
  tone: Tone;
  title: string;
  note: string;
  items: { title: string; body: string }[];
  children?: ReactNode;
}) {
  return (
    <section className={cn("rounded-md p-3 sm:p-4", TONE_CLASS[tone])}>
      <div className="h-full rounded-sm border-2 border-[hsl(var(--art-1))] px-5 py-7 sm:px-9 sm:py-10">
        <h2>{title}</h2>
        <p className="mt-3! text-lg text-muted-foreground">{note}</p>
        <ul className="mt-6 divide-y divide-border border-t border-border">
          {items.map((item) => (
            <li key={item.title} className="py-5 last:pb-0">
              <h3>{item.title}</h3>
              <p className="mt-2! max-w-prose">{item.body}</p>
            </li>
          ))}
        </ul>
        {children}
      </div>
    </section>
  );
}

export default function SustainabilityPage() {
  return (
    <div className="pb-20">
      <h1 className="max-w-4xl">What we do, and what we do not do yet</h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
        Link Flame is a new, small shop. A page like this is usually one long promise, so we
        split it in two. One half is true today. The other half is not.
      </p>

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Ledger tone="teal" title="True today" note="You can check all of it on this site." items={TODAY} />
        <Ledger tone="yellow" title="Not true yet" note="These are goals. None of them is done." items={NOT_YET} />
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4">
        <Button asChild size="lg">
          <Link href="/products">See the guides</Link>
        </Button>
        <Link href="/impact" className="link tap font-bold">
          How we count impact
        </Link>
      </div>
    </div>
  );
}
