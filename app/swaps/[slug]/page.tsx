/**
 * One checked swap. Prerendered from `config/swaps.ts`; unknown slugs 404.
 */
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { SWAP_LABELS } from "@/components/matchbox/labels"
import { SmallLabel } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"
import { SWAPS, type SwapFinding } from "@/config/swaps"
import {
  formatCheckedDate,
  getSwap,
  sourceHost,
  swapLink,
  swapPageDisclosure,
} from "@/lib/swaps"
import type { PageProps } from "@/types/next"

export const dynamicParams = false

export function generateStaticParams() {
  return SWAPS.map((swap) => ({ slug: swap.slug }))
}

export async function generateMetadata({
  params,
}: PageProps<{ slug: string }>): Promise<Metadata> {
  const { slug } = await params
  const swap = getSwap(slug)
  if (!swap) return { title: "Swap not found" }

  const title = `${swap.brand} ${swap.product}, checked`
  const description = `What ${swap.brand} says about this product, what we could confirm, and what is not proven. Checked ${formatCheckedDate(swap.checkedOn)}.`
  return {
    title,
    description,
    alternates: { canonical: `/swaps/${swap.slug}` },
    openGraph: { title, description, type: "article" },
  }
}

const SOURCE_KIND_LABEL = {
  brand: "The brand's page",
  certifier: "The certifier",
  study: "A study or guidance",
} as const

function Finding({ finding }: { finding: SwapFinding }) {
  return (
    <li className="py-4">
      <p>{finding.text}</p>
      {finding.sourceUrl ? (
        <a href={finding.sourceUrl} rel="noopener" className="link tap mt-1 text-base font-semibold">
          Source: {sourceHost(finding.sourceUrl)}
        </a>
      ) : null}
    </li>
  )
}

export default async function SwapPage({ params }: PageProps<{ slug: string }>) {
  const { slug } = await params
  const swap = getSwap(slug)
  if (!swap) notFound()

  const link = swapLink(swap)
  const checked = formatCheckedDate(swap.checkedOn)

  return (
    <article className="pb-20">
      <Link href="/swaps" className="link tap font-semibold">
        All checked swaps
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div>
          <h1>
            {swap.brand} {swap.product}
          </h1>
          <p className="mt-5 max-w-xl text-lg">
            Instead of {swap.replaces.charAt(0).toLowerCase() + swap.replaces.slice(1)}.{" "}
            <span className="text-muted-foreground">
              We do not sell or ship this product, and we have not tested it. We checked the
              brand&rsquo;s claims against certifiers&rsquo; listings and published studies.
            </span>
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button asChild size="lg">
              <a href={link.href} rel={link.rel}>
                See it at {swap.brand}
              </a>
            </Button>
            <span data-voice="display" className="font-display text-3xl leading-none">{swap.price}</span>
          </div>
          <p className="mt-4 max-w-xl text-muted-foreground">
            {swapPageDisclosure(swap)} Price read on {checked}, so it may have changed.
            {swap.priceNote ? ` ${swap.priceNote}` : ""}
          </p>
        </div>
        <SmallLabel {...SWAP_LABELS[swap.category]} className="hidden self-start lg:block" />
      </div>

      {swap.limited ? (
        <div className="mt-10 rounded-md border-2 border-foreground p-5">
          <h2 className="text-card-title">This check is incomplete</h2>
          <p className="mt-2">{swap.limited}</p>
        </div>
      ) : null}

      <div className="mt-12 grid items-start gap-4 lg:grid-cols-2">
        <section aria-labelledby="confirmed-heading" className="tone-teal rounded-md p-6 sm:p-8">
          <h2 id="confirmed-heading">What we could confirm</h2>
          {swap.confirmed.length > 0 ? (
            <ul className="mt-3 divide-y divide-border">
              {swap.confirmed.map((finding) => (
                <Finding key={finding.text} finding={finding} />
              ))}
            </ul>
          ) : (
            <p className="mt-4">
              Nothing yet. We found no certifier listing or published study that confirms a claim
              on the brand&rsquo;s page. That does not mean the claims are false.
            </p>
          )}
          <p className="mt-3 text-muted-foreground">
            A B Corp or climate certification covers the company, not this one product.
          </p>
        </section>

        <section aria-labelledby="open-heading" className="tone-yellow rounded-md p-6 sm:p-8">
          <h2 id="open-heading">What is not proven</h2>
          <ul className="mt-3 divide-y divide-border/40">
            {swap.notProven.map((finding) => (
              <Finding key={finding.text} finding={finding} />
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-20">
        <section aria-labelledby="claims-heading">
          <h2 id="claims-heading">What the brand says</h2>
          <p className="mt-3 text-muted-foreground">
            The brand&rsquo;s claims, in our words. They are not our findings.
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            {swap.brandClaims.map((claim) => (
              <li key={claim}>{claim}</li>
            ))}
          </ul>
        </section>

        <div className="space-y-10">
          <section aria-labelledby="materials-heading">
            <h2 id="materials-heading">What it is made of</h2>
            <p className="mt-3">{swap.materials}</p>
          </section>
          <section aria-labelledby="end-heading">
            <h2 id="end-heading">When it wears out</h2>
            <p className="mt-3">{swap.endOfLife}</p>
          </section>
        </div>
      </div>

      <section aria-labelledby="sources-heading" className="mt-14 border-t-2 border-foreground pt-8">
        <h2 id="sources-heading">Where this comes from</h2>
        <ul className="mt-4 divide-y divide-border">
          {swap.sources.map((source) => (
            <li key={source.url} className="flex flex-wrap items-baseline gap-x-6 py-3">
              <a href={source.url} rel="noopener" className="link tap font-semibold">
                {source.label}
              </a>
              <span className="text-muted-foreground">{SOURCE_KIND_LABEL[source.kind]}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-muted-foreground">
          All read on {checked}. Found a mistake?{" "}
          <Link href="/contact" className="link font-bold text-foreground">
            Tell us
          </Link>{" "}
          and we will read the source again.
        </p>
      </section>
    </article>
  )
}
