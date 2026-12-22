import { render, screen } from '@testing-library/react'
import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  productFindMany: vi.fn(),
  productGroupBy: vi.fn(),
  blogFindMany: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    product: { findMany: mocks.productFindMany, groupBy: mocks.productGroupBy },
    blogPost: { findMany: mocks.blogFindMany },
  },
}))

vi.mock('@/lib/rate-limit', () => ({
  getIdentifier: () => 'ip:test',
  checkPublicReadRateLimit: vi.fn().mockResolvedValue({ success: true, reset: 0 }),
}))

vi.mock('@/lib/logger', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}))

import { GET } from '@/app/api/search/suggestions/route'
import { SearchSuggestions } from '@/components/search/SearchSuggestions'
import type { SearchSuggestionsResponse } from '@/lib/types/search'

async function suggest(q: string) {
  const response = await GET(new NextRequest(`http://localhost/api/search/suggestions?q=${encodeURIComponent(q)}`))
  const body = await response.json()
  return body.data as SearchSuggestionsResponse
}

describe('header search suggestions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.productFindMany.mockResolvedValue([])
    mocks.productGroupBy.mockResolvedValue([])
    mocks.blogFindMany.mockResolvedValue([])
  })

  // The search page finds the free guides and the checked swaps; the dropdown
  // only asked the shop, which sells nothing now, so it said "No results".
  it('finds the free guides and checked swaps the search page finds', async () => {
    const data = await suggest('Kitchen')
    expect(data.guides.map((g) => g.slug)).toContain('the-one-swap-kitchen')

    const swaps = await suggest('paper towels')
    expect(swaps.swaps.map((s) => s.slug)).toContain('marleys-monsters-unpaper-towels')
  })

  it('matches the database rows without regard to case, as the search page does', async () => {
    await suggest('Bamboo')
    const where = mocks.blogFindMany.mock.calls[0][0].where
    expect(where.OR[0].title).toEqual({ contains: 'bamboo', mode: 'insensitive' })
  })

  it('shows a swap match instead of "No results"', () => {
    render(
      <SearchSuggestions
        suggestions={{
          guides: [],
          swaps: [
            {
              slug: 'marleys-monsters-unpaper-towels',
              title: "Marley's Monsters Reusable UNpaper Towels, Solid Colors",
              replaces: 'Paper towels',
            },
          ],
          products: [],
          categories: [],
          blogPosts: [],
        }}
        recentSearches={[]}
        isLoading={false}
        error={null}
        query="paper towels"
        selectedIndex={-1}
        onSelectRecentSearch={() => {}}
        onRemoveRecentSearch={() => {}}
        onResultSelect={() => {}}
      />
    )
    expect(screen.queryByText(/No results found/)).toBeNull()
    expect(screen.getByRole('link', { name: /UNpaper Towels/ })).toHaveAttribute(
      'href',
      '/swaps/marleys-monsters-unpaper-towels'
    )
    expect(screen.getByRole('link', { name: /See all results/ })).toBeInTheDocument()
  })
})
