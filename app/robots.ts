import { MetadataRoute } from 'next'
import { getBaseUrl } from '@/lib/url'

/**
 * Search engines and the bots behind AI answers (ChatGPT search, Claude,
 * Perplexity, Gemini, Copilot) may read every public page; they can only cite
 * what they can fetch. A bot that matches a named group ignores the `*` group,
 * so every group repeats the same private paths. /_next/ stays crawlable:
 * Google renders pages with their CSS and JS.
 */
export const AI_AND_SEARCH_BOTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
  'Amzn-SearchBot',
  'MistralAI-User',
]

const PRIVATE_PATHS = [
  '/api/',
  '/account/',
  '/admin/',
  '/auth/',
  '/cart/',
  '/checkout/',
  '/order-confirmation',
  '/wishlists/',
  '/quiz/results/',
]

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl()
  const group = { allow: '/', disallow: PRIVATE_PATHS }

  return {
    rules: [
      { userAgent: '*', ...group },
      { userAgent: AI_AND_SEARCH_BOTS, ...group },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
