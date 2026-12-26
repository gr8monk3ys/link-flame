import { GUIDES } from '@/config/guides'
import { SWAPS } from '@/config/swaps'

/** Free guides whose title, subtitle or contents mention the term. */
export function matchGuides(query: string) {
  const term = query.toLowerCase()
  return GUIDES.filter((guide) =>
    `${guide.title} ${guide.subtitle} ${guide.inside.join(' ')} guide`.toLowerCase().includes(term)
  )
}

/** Checked swaps whose brand, product, category or what they replace mention the term. */
export function matchSwaps(query: string) {
  const term = query.toLowerCase()
  return SWAPS.filter((swap) =>
    `${swap.brand} ${swap.product} ${swap.category} ${swap.replaces}`.toLowerCase().includes(term)
  )
}
