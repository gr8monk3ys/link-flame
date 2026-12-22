/**
 * Helpers for the Checked swaps pages. The data lives in `config/swaps.ts`.
 */
import { AFFILIATE_LINKS } from "@/config/affiliate-links"
import { SWAP_CATEGORIES, SWAPS, type Swap, type SwapCategory } from "@/config/swaps"

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const

export function getSwap(slug: string): Swap | undefined {
  return SWAPS.find((swap) => swap.slug === slug)
}

/** Categories that have at least one entry, in tally-sheet order. */
export function swapsByCategory(
  swaps: readonly Swap[] = SWAPS
): { category: SwapCategory; swaps: Swap[] }[] {
  return SWAP_CATEGORIES.map((category) => ({
    category,
    swaps: swaps.filter((swap) => swap.category === category),
  })).filter((group) => group.swaps.length > 0)
}

export interface SwapLink {
  href: string
  /** True when the shop earns a commission through this link. */
  paid: boolean
  rel: string
}

type Linked = Pick<Swap, "slug" | "url">
type AffiliateLinks = Readonly<Record<string, string>>

export const PAID_LINK_DISCLOSURE =
  "This is a paid link. We earn a commission if you buy through it. The price you pay is the same."

/**
 * The outbound link for a product. A paid link is marked `sponsored` for search
 * engines, and the page must show the words "paid link" next to it.
 */
export function swapLink(product: Linked, links: AffiliateLinks = AFFILIATE_LINKS): SwapLink {
  const affiliate = links[product.slug]
  return affiliate
    ? { href: affiliate, paid: true, rel: "sponsored nofollow noopener" }
    : { href: product.url, paid: false, rel: "nofollow noopener" }
}

/**
 * The disclosure next to the outbound link on one product page. It is built
 * from the data, so it cannot say "not paid" once the link is paid.
 */
export function swapPageDisclosure(swap: Linked, links: AffiliateLinks = AFFILIATE_LINKS): string {
  return swapLink(swap, links).paid
    ? PAID_LINK_DISCLOSURE
    : "This link is not paid. We earn nothing if you buy."
}

/** The disclosure at the top of the list of all swaps. */
export function swapIndexDisclosure(
  swaps: readonly Linked[] = SWAPS,
  links: AffiliateLinks = AFFILIATE_LINKS
): string {
  if (swaps.some((swap) => swapLink(swap, links).paid)) {
    return "Rows marked “paid link” lead to a page where the link to the brand pays us a commission if you buy. The price you pay is the same. The other links pay us nothing."
  }
  return "No link on these pages is paid. We earn nothing if you buy."
}

/** The newest `checkedOn` date in a list of swaps (ISO dates sort as text). */
export function latestCheckedOn(swaps: readonly Pick<Swap, "checkedOn">[] = SWAPS): string {
  return swaps.reduce((latest, swap) => (swap.checkedOn > latest ? swap.checkedOn : latest), "")
}

/** "2026-11-09" -> "9 November 2026". No Date object, so no time zone drift. */
export function formatCheckedDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return iso
  const month = MONTHS[Number(match[2]) - 1]
  if (!month) return iso
  return `${Number(match[3])} ${month} ${match[1]}`
}

/** Host name of a source URL, without "www.", for use as link text. */
export function sourceHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}
