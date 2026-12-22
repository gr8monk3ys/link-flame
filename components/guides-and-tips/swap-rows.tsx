import Link from "next/link"

import { SWAP_LABELS } from "@/components/matchbox/labels"
import { SmallLabel } from "@/components/matchbox/Matchbox"
import { SWAPS, type SwapCategory } from "@/config/swaps"

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

/** Checked swaps from some categories, or by slug, as rows. */
export function SwapRows({ categories, slugs }: { categories?: SwapCategory[]; slugs?: string[] }) {
  const swaps = SWAPS.filter(
    (swap) => categories?.includes(swap.category) || slugs?.includes(swap.slug)
  )

  return (
    <ul className="divide-y divide-border">
      {swaps.map((swap) => (
        <li key={swap.slug}>
          <Link
            href={`/swaps/${swap.slug}`}
            className="group grid grid-cols-[3.75rem_1fr] items-center gap-4 py-3"
          >
            <SmallLabel {...SWAP_LABELS[swap.category]} />
            <span>
              <span className="block text-lg font-bold leading-snug underline-offset-4 group-hover:underline">
                {swap.brand} {swap.product}
              </span>
              <span className="block text-muted-foreground">
                Instead of {lowerFirst(swap.replaces)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
