/**
 * The PDF guides, all free. One place for their facts, because the guides
 * page, home page, blog, search and quiz all name them.
 *
 * The PDFs are rendered from the manuscripts in the private products repo
 * with `scripts/render-guide-pdf.mjs --free`; update `pages` when a new render
 * changes the count. The one-day starter guide is in config/free-guide.ts.
 */
export interface Guide {
  /** Anchor on /guides. */
  slug: string
  title: string
  subtitle: string
  inside: readonly string[]
  pages: number
  /** Public path of the PDF under `public/`. */
  href: string
  /** Matches what a page or a quiz answer is about. */
  topic?: RegExp
}

export const GUIDES: readonly [Guide, ...Guide[]] = [
  {
    slug: "the-waste-audit-workbook",
    title: "The Waste Audit Workbook",
    subtitle: "Count one week of household trash, then choose your first swap.",
    inside: [
      "Seven printable tally sheets and a weekly summary",
      "A worksheet that turns one week into a yearly estimate",
      "A ranking page that flags swaps needing many uses to pay off",
      "A page for a second count 90 days later",
    ],
    pages: 22,
    href: "/downloads/link-flame-waste-audit-workbook.pdf",
  },
  {
    slug: "the-one-swap-kitchen",
    title: "The One-Swap Kitchen",
    subtitle: "Four weeks, four kitchen swaps, with honest notes on each.",
    inside: [
      "Five questions for judging any reusable",
      "Four weekly swaps, each with a note on when to skip it",
      "Composting, including in an apartment",
      "A pantry inventory, a bulk shopping list and a tracker",
    ],
    pages: 25,
    href: "/downloads/link-flame-one-swap-kitchen.pdf",
    topic: /kitchen|coffee|\btea\b|lunch|grocer|food/i,
  },
  {
    slug: "the-plastic-free-bathroom-field-guide",
    title: "The Plastic-Free Bathroom Field Guide",
    subtitle: "Swap bathroom items one at a time, only as they run out.",
    inside: [
      "Toothbrushes to toilet paper, item by item, with the trade-offs",
      "How to read words like biodegradable and compostable",
      "A bathroom inventory and a run-out planner",
      "No brand names and no health claims",
    ],
    pages: 31,
    href: "/downloads/link-flame-plastic-free-bathroom.pdf",
    topic: /bathroom|personal.care|shampoo|razor|beauty/i,
  },
]

/** Every guide, the one closest to `about` first. */
export function guidesFor(about = ""): [Guide, ...Guide[]] {
  const match = GUIDES.find((guide) => guide.topic?.test(about)) ?? GUIDES[0]
  return [match, ...GUIDES.filter((guide) => guide !== match)]
}

/** Product pages the guides had while they were sold (sitemap, 2026-12-10), so old links keep working. */
const OLD_PRODUCT_PAGES: Record<string, string> = {
  "/products/cmwa6r1ah0000ax2g2kugf9ct": "/guides#the-waste-audit-workbook",
  "/products/cmwa6r1in0001ax2gu07xarto": "/guides#the-one-swap-kitchen",
  "/products/cmwa6r1nt0002ax2g99s04gnu": "/guides#the-plastic-free-bathroom-field-guide",
  // The Swap Starter Set was all three together.
  "/products/cmwa6r1sm0003ax2gq4hry640": "/guides",
}

/** Where a guide's old product page now lives, or null for any other path. */
export function guideRedirect(pathname: string): string | null {
  return OLD_PRODUCT_PAGES[pathname] ?? null
}
