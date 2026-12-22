
import { getBaseUrl } from '@/lib/url'

/**
 * Application-wide constants
 *
 * This file contains hardcoded values used throughout the application
 * to ensure consistency and make updates easier.
 */

/**
 * Currency configuration
 */
export const CURRENCY = {
  code: 'USD',
  symbol: '$',
  locale: 'en-US',
} as const

/**
 * Format a price value according to the application's currency settings
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: 'currency',
    currency: CURRENCY.code,
  }).format(amount)
}

/**
 * Contact information
 */
/**
 * Support mailbox, read from NEXT_PUBLIC_SUPPORT_EMAIL. The store does not own
 * a domain with a mailbox yet, so there is deliberately no hardcoded fallback:
 * when it is unset, pages link to /contact instead (see SupportLink).
 */
export const SUPPORT_EMAIL: string | null =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || null

/** `mailto:` link when a mailbox is configured, else the contact page. */
export const SUPPORT_HREF: string = SUPPORT_EMAIL
  ? `mailto:${SUPPORT_EMAIL}`
  : '/contact'

export const CONTACT = {
  supportEmail: SUPPORT_EMAIL,
  // Same single mailbox: the store has no separate business or press addresses.
  businessEmail: SUPPORT_EMAIL,
  pressEmail: SUPPORT_EMAIL,
} as const

/**
 * Social media links
 */
export const SOCIAL_LINKS = {
  twitter: 'https://twitter.com/linkflame',
  instagram: 'https://instagram.com/linkflame',
  pinterest: 'https://pinterest.com/linkflame',
  github: 'https://github.com/gr8monk3ys/link-flame',
} as const

/**
 * Application limits and thresholds
 */
export const LIMITS = {
  // Cart
  maxCartItems: 50,
  minCheckoutAmount: 0,
  // Matches the Stripe Checkout shipping options and /shipping-policy.
  freeShippingThreshold: 75,

  // Pagination
  defaultPageSize: 12,
  maxPageSize: 100,

  // Input lengths
  maxProductTitleLength: 200,
  maxDescriptionLength: 2000,
  maxCommentLength: 500,

  // Rate limiting
  rateLimitWindow: 60 * 1000, // 1 minute in milliseconds
  maxRequestsPerWindow: 100,
} as const

/**
 * Gift card sales. Closed until the shop can keep the gift card promises: the
 * code is emailed to nobody today (there is no gift card email), and the old
 * 1-year expiry needs the owner's policy call (federal and California gift card
 * rules). Balance checks and redeeming existing cards keep working while closed.
 */
export const GIFT_CARD_SALES_OPEN = false

/**
 * Print-on-demand sales (the tote and the tee, fulfilled by Printful). Closed
 * while the shop runs affiliate-first: the guides are free, and the swap pages
 * point to other brands. While closed, printful products are
 * left out of every listing, their pages 404, and the cart and checkout refuse
 * them. Orders already paid keep working (order pages, the Printful webhook).
 * To reopen: connect Printful (PRINTFUL_API_KEY, webhook), set this to true,
 * and put the copy back on the home, about, FAQ and policy pages.
 */
export const PRINT_ON_DEMAND_OPEN = false

/**
 * Guide sales. Closed because the guides are free: they download from /guides
 * (config/guides.ts), so digital products are left out of every listing and
 * the cart and checkout refuse them. Guides already paid for keep their
 * download links (/api/downloads/[token]). Store pages send visitors to
 * /guides while nothing else is for sale (lib/store-closed.ts).
 */
export const GUIDE_SALES_OPEN = false

/**
 * Feature flags
 * Simple boolean flags to enable/disable features
 */
export const FEATURES = {
  enableWishlist: false,
  enableProductReviews: false,
  enableNewsletter: true,
  enableBlog: true,
  enableContactForm: true,
} as const

/**
 * API configuration
 */

export const API = {
  baseUrl: getBaseUrl(),
  timeout: 30000, // 30 seconds
} as const

/**
 * SEO defaults
 */
export const SEO = {
  siteName: 'Link Flame',
  siteDescription: 'Your trusted source for eco-friendly living and sustainable product recommendations.',
  defaultOgImage: '/images/og-default.jpg',
} as const

/**
 * Date formatting
 */
export const DATE_FORMATS = {
  short: 'MMM d, yyyy',
  long: 'MMMM d, yyyy',
  withTime: 'MMM d, yyyy h:mm a',
  iso: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
} as const

/**
 * Security configuration
 */
export const SECURITY = {
  // CSRF token settings
  csrf: {
    cookieName: 'csrf_token',
    tokenLength: 32, // bytes
    tokenExpiry: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  },

  // Rate limiting
  rateLimit: {
    standard: {
      requests: 10,
      window: '10 s',
    },
    strict: {
      requests: 5,
      window: '1 m',
    },
  },

  // Password requirements
  password: {
    minLength: 8,
    maxLength: 100,
  },

  // Session settings
  session: {
    guestSessionExpiry: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
    guestSessionPrefix: 'guest_',
  },
} as const

/**
 * Cache configuration
 */
export const CACHE = {
  // TTL values in seconds
  ttl: {
    short: 300, // 5 minutes
    medium: 1800, // 30 minutes
    long: 3600, // 1 hour
    veryLong: 86400, // 24 hours
  },

  // Cache key prefixes
  keys: {
    products: 'cache:products',
    categories: 'cache:categories',
    priceRanges: 'cache:price_ranges',
    blogPosts: 'cache:blog_posts',
    blogCategories: 'cache:blog_categories',
    blogTags: 'cache:blog_tags',
  },
} as const
