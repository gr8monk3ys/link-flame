import type { LabelArtName } from "@/components/matchbox/LabelArt"
import type { Tone } from "@/components/matchbox/Matchbox"
import type { SwapCategory } from "@/config/swaps"

export interface SubjectLink {
  href: string
  label: string
  note: string
}

export interface Subject {
  title: string
  href: string
  art: LabelArtName
  tone: Tone
  /** What the page holds, in one sentence. */
  summary: string
}

export interface Topic {
  title: string
  /** What the site already has on it, closest first. */
  links?: SubjectLink[]
}

export interface TopicSubject extends Subject {
  /** Pages linked from the subject page. The article behind each is not written yet. */
  topics: Record<string, Topic>
  /** Pointers every topic page in the subject carries. */
  principles: string[]
  /** Where any topic page can send you next. */
  links: SubjectLink[]
}

const swapsLink = (category: SwapCategory, note: string): SubjectLink => ({
  href: `/swaps#${category.toLowerCase().replace(/[^a-z]+/g, "-")}`,
  label: `Checked swaps: ${category.toLowerCase()}`,
  note,
})

const GUIDES: SubjectLink = {
  href: "/products",
  label: "Our PDF guides",
  note: "The guides we write and sell. You download them the moment you pay.",
}
const FREE_COUNT: SubjectLink = {
  href: "/free-guide",
  label: "The First Count",
  note: "A free tally sheet that shows what your household throws away most.",
}
const FOOTPRINT: SubjectLink = {
  href: "/guides-and-tips/green-home#carbon-calculator",
  label: "Carbon footprint calculator",
  note: "An estimate for your household, from your bills, travel and diet.",
}
const ENERGY: SubjectLink = {
  href: "/guides-and-tips/green-home#energy-calculator",
  label: "Energy upgrade calculator",
  note: "What a set of upgrades might cost and how long they take to pay back.",
}
const APPLIANCES: SubjectLink = {
  href: "/guides-and-tips/best-sustainable-appliances",
  label: "Before you buy an appliance",
  note: "Four checks, and what to look for in each kind of machine.",
}
const COMMUTE: SubjectLink = {
  href: "/guides-and-tips/clean-transport#commute-calculator",
  label: "Commute calculator",
  note: "A year of your trips in distance, CO₂ and money.",
}
const TRAVEL: SubjectLink = {
  href: "/guides-and-tips/sustainable-travel",
  label: "Travel",
  note: "Four things to pack and three choices to make before you go.",
}
const BLOG: SubjectLink = {
  href: "/blogs",
  label: "The blog",
  note: "Longer articles, newest first.",
}
const BLOG_WASTE: SubjectLink = {
  href: "/blogs/categories/zero-waste",
  label: "Zero waste articles",
  note: "Everything on the blog about throwing less away.",
}
const BLOG_HOME: SubjectLink = {
  href: "/blogs/categories/green-home",
  label: "Green home articles",
  note: "Everything on the blog about the house and garden.",
}

export const greenHome: TopicSubject = {
  title: "Green home and garden",
  href: "/guides-and-tips/green-home",
  art: "home",
  tone: "teal",
  summary: "Two calculators: what your household emits, and what an upgrade might save.",
  topics: {
    solar: { title: "Solar power", links: [ENERGY, FOOTPRINT] },
    insulation: { title: "Home insulation", links: [ENERGY] },
    water: { title: "Saving water", links: [BLOG_HOME, APPLIANCES] },
    rainwater: { title: "Rainwater harvesting" },
    greywater: { title: "Greywater systems" },
    composting: { title: "Composting" },
    "native-plants": { title: "Native plants" },
    permaculture: { title: "Permaculture basics" },
    appliances: { title: "Energy-efficient appliances", links: [APPLIANCES, ENERGY] },
    cleaning: {
      title: "Cleaning products",
      links: [swapsLink("Cleaning", "Cleaners and laundry detergent from other brands.")],
    },
    furniture: { title: "Furniture" },
  },
  principles: [
    "Start with the highest impact: insulation, efficient appliances, and smart usage.",
    "Prefer durable, repairable products over single-use replacements.",
    "Track wins: energy usage, waste reduction, and water savings.",
  ],
  links: [BLOG_HOME, FOOTPRINT, ENERGY],
}

export const zeroWaste: TopicSubject = {
  title: "Zero waste",
  href: "/guides-and-tips/zero-waste",
  art: "waste",
  tone: "yellow",
  summary: "Count what you throw away, swap one thing, and keep it going.",
  topics: {
    assess: { title: "Count your waste", links: [FREE_COUNT] },
    replace: { title: "Replace one thing", links: [{ href: "/swaps", label: "Checked swaps", note: "Reusables from other brands, with what we could and could not confirm." }] },
    maintain: { title: "Keep it going" },
    kitchen: {
      title: "Kitchen and food",
      links: [GUIDES, swapsLink("Food packaging", "Wraps and bags that stand in for cling film and zip bags.")],
    },
    bathroom: {
      title: "Bathroom and personal care",
      links: [GUIDES, swapsLink("Bathroom", "Razors, shampoo, toothpaste and toilet paper.")],
    },
  },
  principles: [
    "Start with the biggest recurring waste in your week.",
    "Swap one item at a time, and pick the version you will keep using.",
    "Focus on systems: refills, reusables, and routines.",
  ],
  links: [FREE_COUNT, BLOG_WASTE, GUIDES],
}

export const fashionBeauty: TopicSubject = {
  title: "Fashion and beauty",
  href: "/guides-and-tips/fashion-beauty",
  art: "clothes",
  tone: "red",
  summary: "Three rules for the wardrobe and three for the bathroom shelf.",
  topics: {
    "sustainable-fashion": { title: "Sustainable fashion" },
    "sustainable-wardrobe": { title: "A wardrobe that lasts" },
    "ethical-jewelry": { title: "Ethical jewelry" },
    "clean-beauty": { title: "Clean beauty" },
    "natural-skincare": { title: "Natural skincare" },
  },
  principles: [
    "Buy fewer, higher-quality items you will actually wear or finish.",
    "Look for refillable, recyclable, and plastic-free packaging.",
    "Prefer transparent brands with credible certifications.",
  ],
  links: [
    swapsLink("Bathroom", "Shampoo, toothpaste and razors, with what is proven about each."),
    swapsLink("Cleaning", "Laundry powder and pods without the plastic jug."),
    BLOG,
  ],
}

export const cleanTransport: TopicSubject = {
  title: "Getting around",
  href: "/guides-and-tips/clean-transport",
  art: "transport",
  tone: "teal",
  summary: "Work out a year of your commute in distance, CO₂ and money.",
  topics: {
    "ev-guide": { title: "Buying an electric car", links: [COMMUTE] },
    "e-bikes": { title: "Comparing e-bikes", links: [COMMUTE] },
    charging: { title: "Charging an electric car", links: [COMMUTE] },
    "eco-travel": { title: "Lower-impact travel", links: [TRAVEL] },
  },
  principles: [
    "Prefer walking, transit, and cycling for short trips.",
    "When driving, combine errands and keep tires properly inflated.",
    "If you buy new gear, choose durable and repairable options.",
  ],
  links: [COMMUTE, TRAVEL, FOOTPRINT],
}

export const travel: Subject = {
  title: "Travel",
  href: "/guides-and-tips/sustainable-travel",
  art: "travel",
  tone: "yellow",
  summary: "Four things to pack, and three choices to make before you go.",
}

export const appliances: Subject = {
  title: "Appliances",
  href: "/guides-and-tips/best-sustainable-appliances",
  art: "appliances",
  tone: "red",
  summary: "What to check before you replace a fridge, a washer or a heating system.",
}

export const SUBJECTS: Subject[] = [
  greenHome,
  zeroWaste,
  fashionBeauty,
  cleanTransport,
  travel,
  appliances,
]
