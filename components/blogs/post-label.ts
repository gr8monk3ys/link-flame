import type { Label } from "@/components/matchbox/labels"

/** What a post without a usable picture shows instead: a label for its subject. */
const BY_WORD: ReadonlyArray<[RegExp, Label]> = [
  [/bathroom|shampoo|razor/i, { art: "bathroom", tone: "yellow" }],
  [/coffee|\btea\b/i, { art: "coffee", tone: "white" }],
  [/lunch|takeout/i, { art: "takeout", tone: "yellow" }],
  [/grocer|produce/i, { art: "produce", tone: "white" }],
  [/kitchen|cook/i, { art: "kitchen", tone: "teal" }],
  [/laundry|clothes|wardrobe/i, { art: "clothes", tone: "red" }],
  [/clean/i, { art: "cleaning", tone: "red" }],
  [/gift|wrapping/i, { art: "parcel", tone: "red" }],
  [/appliance|energy|phone|batter/i, { art: "appliances", tone: "red" }],
  [/compost/i, { art: "waste", tone: "teal" }],
]

const BY_CATEGORY: ReadonlyArray<[RegExp, Label]> = [
  [/home|garden/i, { art: "home", tone: "teal" }],
  [/waste/i, { art: "waste", tone: "yellow" }],
  [/fashion|beauty/i, { art: "clothes", tone: "red" }],
  [/travel/i, { art: "travel", tone: "yellow" }],
  [/transport/i, { art: "transport", tone: "teal" }],
  [/guide/i, { art: "match", tone: "red" }],
  [/update|news/i, { art: "news", tone: "white" }],
]

const find = (list: ReadonlyArray<[RegExp, Label]>, text: string) =>
  list.find(([pattern]) => pattern.test(text))?.[1]

export function categoryLabel(category = ""): Label {
  return find(BY_CATEGORY, category) ?? { art: "news", tone: "yellow" }
}

export function postLabel(post: { title: string; category?: string }): Label {
  return find(BY_WORD, post.title) ?? categoryLabel(post.category)
}

/** The stock leaf photo is what a post gets when nobody chose a picture. */
export const hasPhoto = (src?: string | null): src is string =>
  Boolean(src) && !src?.endsWith("/default-hero.jpg")

/** "sustainable-living" as a person would write it. */
export const tagName = (tag: string) => tag.replaceAll("-", " ")

export const tagHref = (tag: string) => `/blogs/tags/${encodeURIComponent(tag.toLowerCase())}`
