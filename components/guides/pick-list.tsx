import Link from "next/link"

import { Button } from "@/components/ui/button"
import { AFFILIATE_LINKS } from "@/config/affiliate-links"
import type { ProductPick } from "@/config/picks"
import { getSwap, PAID_LINK_DISCLOSURE, swapLink } from "@/lib/swaps"

/** Products other people tested: what they found, what they disliked, where it is sold. */
export function PickList({
  picks,
  links = AFFILIATE_LINKS,
}: {
  picks: readonly ProductPick[]
  links?: Readonly<Record<string, string>>
}) {
  return (
    <ul className="divide-y divide-border border-y-2 border-foreground">
      {picks.map((pick) => {
        const link = swapLink(pick, links)
        return (
          <li
            key={pick.slug}
            aria-label={pick.name}
            className="grid gap-x-16 gap-y-6 py-9 lg:grid-cols-[1fr_1.5fr] lg:py-11"
          >
            <div>
              <h3>{pick.name}</h3>
              <p className="mt-2 text-muted-foreground">Instead of {pick.replaces}.</p>
              <p data-voice="display" className="mt-4 font-display text-2xl leading-none">
                {pick.price}
              </p>
              {pick.priceNote ? (
                <p className="mt-2 text-muted-foreground">{pick.priceNote}</p>
              ) : null}
              <Button asChild variant="outline" className="mt-5">
                <a href={link.href} rel={link.rel} aria-label={`See ${pick.name} at ${pick.seller}`}>
                  See it at {pick.seller}
                </a>
              </Button>
              {link.paid ? <p className="mt-3 max-w-[40ch]">{PAID_LINK_DISCLOSURE}</p> : null}
            </div>

            <div className="max-w-[62ch]">
              <h4>What testers found</h4>
              <ul className="mt-2 space-y-4">
                {pick.tests.map((test) => (
                  <li key={test.url}>
                    <p>{test.found}</p>
                    <a href={test.url} rel="noopener" className="link tap text-base font-semibold">
                      Read the test by {test.by}
                      {test.date ? `, ${test.date}` : ""}
                    </a>
                  </li>
                ))}
              </ul>
              <h4 className="mt-5">What to know first</h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-primary">
                {pick.drawbacks.map((drawback) => (
                  <li key={drawback}>{drawback}</li>
                ))}
              </ul>
              {getSwap(pick.slug) ? (
                <Link href={`/swaps/${pick.slug}`} className="link tap mt-3 text-base font-semibold">
                  Which of its claims we could confirm
                </Link>
              ) : null}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
