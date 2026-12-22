import { getBaseUrl } from "@/lib/url"

export type SiteConfig = typeof siteConfig

// Determine the base URL based on the environment
const baseUrl = getBaseUrl()

export const siteConfig = {
  name: "Link Flame",
  description: "Practical guides for wasting less at home, and a few things we make ourselves.",
  url: baseUrl,
  mainNav: [
    { title: "Guides", href: "/products" },
    { title: "Checked swaps", href: "/swaps" },
    { title: "Find your swap", href: "/quiz" },
    {
      title: "Learn",
      items: [
        {
          title: "Green home and garden",
          href: "/guides-and-tips/green-home",
          description: "Energy, water, and what grows on a windowsill",
        },
        {
          title: "Zero waste",
          href: "/guides-and-tips/zero-waste",
          description: "Kitchen, bathroom and shopping habits",
        },
        {
          title: "Fashion and beauty",
          href: "/guides-and-tips/fashion-beauty",
          description: "Clothes and bathroom shelves that last",
        },
        {
          title: "Getting around",
          href: "/guides-and-tips/clean-transport",
          description: "Bikes, buses, EVs and charging",
        },
        {
          title: "Travel",
          href: "/guides-and-tips/sustainable-travel",
          description: "Pack lighter and waste less on the road",
        },
        {
          title: "The blog",
          href: "/blogs",
          description: "Longer reads and news from the shop",
        },
      ],
    },
    { title: "About", href: "/about-us" },
  ],
  links: {
    twitter: "https://twitter.com/linkflame",
    github: "https://github.com/gr8monk3ys/link-flame",
    docs: "/docs",
    instagram: "https://instagram.com/linkflame",
    pinterest: "https://pinterest.com/linkflame",
  },
}
