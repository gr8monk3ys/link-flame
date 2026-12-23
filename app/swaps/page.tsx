/**
 * Checked swaps: other brands' products, with what could be confirmed and
 * what could not. The entries live in `config/swaps.ts`.
 */
import type { Metadata } from "next"
import Link from "next/link"

import { SWAP_LABELS, swapCategoryId } from "@/components/matchbox/labels"
import { SmallLabel } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"
import { SWAPS } from "@/config/swaps"
import {
  formatCheckedDate,
  latestCheckedOn,
  swapIndexDisclosure,
  swapLink,
  swapsByCategory,
} from "@/lib/swaps"

export const metadata: Metadata = {
  title: "Checked swaps",
  description:
    "Reusable and low-waste products from other brands. For each one: what the brand says, what we could confirm, and what is not proven.",
  alternates: { canonical: "/swaps" },
  openGraph: {
    title: "Checked swaps",
    description:
      "Other brands' low-waste products, with what is proven and what is not.",
    type: "website",
  },
}

const METHOD = [
  {
    title: "Read the brand's page",
    body: "We note the price, the materials and each claim, with the date.",
  },
  {
    title: "Look for proof",
    body: "We look up each certification in the certifier's own directory, and we look for a published study. A brand's word about itself is not proof.",
  },
  {
    title: "Say what is missing",
    body: "If we could not confirm a claim, we say so. That does not mean the claim is false.",
  },
] as const

export default function SwapsPage() {
  const groups = swapsByCategory()
  const checked = formatCheckedDate(latestCheckedOn())

  return (
    <div>
      <section className="bleed tone-teal -mt-8">
        <div className="grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20 lg:py-16">
          <div>
            <h1>Other brands&rsquo; swaps, checked</h1>
            <p className="mt-5 text-lg">
              {SWAPS.length} products from other brands that each replace something you throw
              away. For each one we read the brand&rsquo;s page, then looked for proof in a
              certifier&rsquo;s own listing or a published study.
            </p>
          </div>
          <div className="lg:pt-3">
            <p className="text-lg font-bold">
              We do not sell or ship these products, and we have not tested them.
            </p>
            <p className="text-muted-foreground">
              {swapIndexDisclosure()} Last checked {checked}.
            </p>
          </div>
        </div>
      </section>

      <div className="py-6 lg:py-10">
        {groups.map((group) => {
          const id = swapCategoryId(group.category)
          return (
            <section
              key={group.category}
              aria-labelledby={id}
              className="grid gap-5 border-b-2 border-foreground py-10 last:border-b-0 sm:grid-cols-[9rem_1fr] sm:gap-10 lg:grid-cols-[14rem_1fr] lg:gap-16"
            >
              <SmallLabel {...SWAP_LABELS[group.category]} className="max-w-36 sm:max-w-none sm:self-start" />
              <div>
                <h2 id={id}>{group.category}</h2>
                <ul className="mt-4 divide-y divide-border">
                  {group.swaps.map((swap) => (
                    <li key={swap.slug}>
                      <Link
                        href={`/swaps/${swap.slug}`}
                        className="group grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[1fr_auto]"
                      >
                        <span className="text-xl font-bold leading-snug underline-offset-4 group-hover:underline">
                          {swap.brand} {swap.product}
                        </span>
                        <span className="font-bold sm:text-right">{swap.price}</span>
                        <span className="text-muted-foreground">
                          Instead of {swap.replaces.charAt(0).toLowerCase() + swap.replaces.slice(1)}
                          {swapLink(swap).paid ? ". Paid link" : ""}
                        </span>
                        <span className="text-muted-foreground sm:text-right">
                          {swap.confirmed.length === 0
                            ? "Nothing confirmed"
                            : `${swap.confirmed.length} confirmed`}
                          , {swap.notProven.length} not proven
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )
        })}
      </div>

      <section aria-labelledby="method-heading" className="bleed bg-muted">
        <div className="py-14 lg:py-20">
          <h2 id="method-heading">How we check</h2>
          <ol className="mt-8 grid gap-8 lg:grid-cols-3 lg:gap-12">
            {METHOD.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8">
            Prices and pages change, so each page shows the day we read it. Found a mistake?{" "}
            <Link href="/contact" className="link font-bold">
              Tell us
            </Link>{" "}
            and we will read the source again.
          </p>
        </div>
      </section>

      <section aria-labelledby="count-heading" className="py-14 lg:py-20">
        <h2 id="count-heading">Count first, then buy one</h2>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          The groups on this page match the tally sheet in our free guide. Count one day of
          waste, then buy the one swap that fits your biggest pile. Do not buy the rest.
        </p>
        <Button asChild variant="outline" size="lg" className="mt-7">
          <Link href="/free-guide">Get the free guide</Link>
        </Button>
      </section>
    </div>
  )
}
