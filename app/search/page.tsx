import { Suspense } from 'react'
import type { Metadata } from 'next'
import Form from 'next/form'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

import { SearchLanding, SearchResults } from './SearchResults'
import { ResultsSkeleton } from './ResultsSkeleton'

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search for products, categories, and blog posts on Link Flame.',
  // Result pages are thin and endless; the pages they link to are indexed.
  robots: { index: false, follow: true },
}

interface SearchPageProps {
  searchParams: Promise<{ q?: string | string[] }>
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams
  const query = ((Array.isArray(q) ? q[0] : q) ?? '').trim()

  return (
    <div className="pb-16 lg:pb-24">
      <section className="bleed tone-yellow -mt-8">
        <div className="py-10 lg:py-14">
          <h1 className="wrap-anywhere">
            {query ? <>Results for &ldquo;{query}&rdquo;</> : 'What are you looking for?'}
          </h1>
          <Form action="/search" role="search" className="mt-6 max-w-3xl">
            <Label htmlFor="search-page-query">Search the guides, the checked swaps and the blog</Label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              {/* Keyed, so the field follows the address when a suggestion is pressed. */}
              <input
                key={query}
                id="search-page-query"
                name="q"
                type="search"
                autoComplete="off"
                required
                defaultValue={query}
                className="tone-white h-16 w-full min-w-0 rounded-md border-2 border-ink px-4 text-2xl font-bold"
              />
              <Button type="submit" className="h-16 px-8 text-xl">
                Search
              </Button>
            </div>
          </Form>
        </div>
      </section>

      {query ? (
        <Suspense key={query} fallback={<ResultsSkeleton />}>
          <SearchResults query={query} />
        </Suspense>
      ) : (
        <SearchLanding />
      )}

      <p className="border-t-2 border-foreground pt-8 text-lg">
        Not sure what it is called?{' '}
        <Link href="/quiz" className="link font-bold">
          Answer five questions
        </Link>{' '}
        about your home, or{' '}
        <Link href="/contact" className="link font-bold">
          ask us
        </Link>
        .
      </p>
    </div>
  )
}
