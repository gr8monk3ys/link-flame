/**
 * Search-related type definitions for the predictive search feature
 */

export interface ProductSuggestion {
  id: string
  title: string
  price: number
  salePrice: number | null
  image: string
  category: string
  slug: string
}

export interface CategorySuggestion {
  name: string
  count: number
}

export interface BlogPostSuggestion {
  id: string
  title: string
  slug: string
  coverImage: string | null
  category: string | null
  publishedAt: string
}

export interface GuideSuggestion {
  slug: string
  title: string
  subtitle: string
}

export interface SwapSuggestion {
  slug: string
  title: string
  replaces: string
}

export interface SearchSuggestionsResponse {
  guides: GuideSuggestion[]
  swaps: SwapSuggestion[]
  products: ProductSuggestion[]
  categories: CategorySuggestion[]
  blogPosts: BlogPostSuggestion[]
}

export interface SearchState {
  query: string
  isOpen: boolean
  isLoading: boolean
  error: string | null
  suggestions: SearchSuggestionsResponse | null
  recentSearches: string[]
  selectedIndex: number
}

export interface RecentSearch {
  query: string
  timestamp: number
}

export const RECENT_SEARCHES_KEY = 'link-flame-recent-searches:v1'
/** Pre-versioning key; read once and migrated by storageGet. */
export const LEGACY_RECENT_SEARCHES_KEY = 'link-flame-recent-searches'
export const MAX_RECENT_SEARCHES = 5
