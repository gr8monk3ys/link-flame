import Link from "next/link"

import { SmallLabel } from "@/components/matchbox/Matchbox"
import { SWAP_LABELS, swapCategoryId } from "@/components/matchbox/labels"
import { Button } from "@/components/ui/button"
import { SWAP_CATEGORIES, SWAPS } from "@/config/swaps"

/** The other half of the shop: other brands' reusables, by what they replace. */
export default function SwapsSection() {
  const groups = SWAP_CATEGORIES.map((category) => ({
    category,
    count: SWAPS.filter((swap) => swap.category === category).length,
  })).filter((group) => group.count > 0)

  return (
    <section aria-labelledby="swaps-heading" className="bleed tone-teal">
      <div className="grid gap-12 py-16 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-24">
        <div>
          <h2 id="swaps-heading" className="text-[clamp(2.4rem,4.6vw,4rem)]">
            {SWAPS.length} swaps from other brands, checked
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            We read the brand&rsquo;s claims, then look for proof from a certifier or a
            published study. Each page says what held up and what we could not confirm. We
            don&rsquo;t sell these, and we haven&rsquo;t tested them.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/swaps">See all {SWAPS.length}</Link>
          </Button>
        </div>

        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {groups.map(({ category, count }) => (
            <li key={category}>
              <Link href={`/swaps#${swapCategoryId(category)}`} className="group block">
                <SmallLabel {...SWAP_LABELS[category]} />
                <span className="mt-3 block font-bold leading-snug underline-offset-4 group-hover:underline">
                  {category}
                </span>
                <span className="block text-muted-foreground">{count} checked</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
