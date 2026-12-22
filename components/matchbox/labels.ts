import type { LabelArtName } from "@/components/matchbox/LabelArt"
import type { Tone } from "@/components/matchbox/Matchbox"
import type { SwapCategory } from "@/config/swaps"

export interface Label {
  art: LabelArtName
  tone: Tone
}

/** The printed label each swap category carries, wherever it appears. */
export const SWAP_LABELS: Record<SwapCategory, Label> = {
  "Food packaging": { art: "food", tone: "yellow" },
  "Produce bags": { art: "produce", tone: "white" },
  "Paper towels and wipes": { art: "cloth", tone: "red" },
  "Coffee and tea": { art: "coffee", tone: "white" },
  Bathroom: { art: "bathroom", tone: "yellow" },
  Cleaning: { art: "cleaning", tone: "red" },
  "Takeout and delivery": { art: "takeout", tone: "yellow" },
  Other: { art: "match", tone: "white" },
}

/** Anchor for a category on /swaps. */
export const swapCategoryId = (category: string) =>
  category.toLowerCase().replace(/[^a-z]+/g, "-")

const PRODUCT_LABELS: ReadonlyArray<[RegExp, Label]> = [
  [/starter set|bundle/i, { art: "set", tone: "red" }],
  [/audit|count/i, { art: "tally", tone: "yellow" }],
  [/kitchen/i, { art: "kitchen", tone: "teal" }],
  [/bathroom/i, { art: "bathroom", tone: "white" }],
  [/tote|bag/i, { art: "bag", tone: "yellow" }],
  [/tee|shirt/i, { art: "clothes", tone: "teal" }],
]

/** The label for something we sell, chosen from its name. */
export function productLabel(title: string): Label {
  return PRODUCT_LABELS.find(([pattern]) => pattern.test(title))?.[1] ?? { art: "match", tone: "red" }
}

/** A guide's name without its article, short enough for a label. */
export const labelTitle = (title: string) =>
  title.replace(/^The /, "").replace(/ Field Guide$/, "")

/** Guides are drawn as matchboxes; everything else has a photo. */
export const isGuideImage = (image: string) => image.includes("/guide-")
