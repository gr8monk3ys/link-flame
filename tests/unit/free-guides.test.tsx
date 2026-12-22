import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import GuidesPage from '@/app/guides/page'
import { QuizResults } from '@/components/quiz/QuizResults'
import { GUIDE_SALES_OPEN } from '@/config/constants'
import { GUIDES, guideRedirect, guidesFor } from '@/config/guides'
import { redirectWhenNothingForSale } from '@/lib/store-closed'

const count = vi.hoisted(() => vi.fn())
vi.mock('@/lib/prisma', () => ({ prisma: { product: { count } } }))
vi.mock('next/navigation', () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`)
  },
}))
vi.mock('@/lib/providers/CartProvider', () => ({ useCart: () => ({ addItemToCart: vi.fn() }) }))

describe('the guides are free', () => {
  it('ships with guide sales closed', () => {
    expect(GUIDE_SALES_OPEN).toBe(false)
  })

  it('offers every guide as a plain download, with no price, cart or sign-up', () => {
    const { container } = render(<GuidesPage />)
    for (const guide of GUIDES) {
      const link = screen.getByRole('link', { name: `Download ${guide.title}` })
      expect(link).toHaveAttribute('href', guide.href)
      expect(link).toHaveAttribute('download')
      expect(container.querySelector(`#${guide.slug}`)).not.toBeNull()
    }
    expect(container.textContent).not.toMatch(/\$\d|add to cart|buy/i)
    expect(container.querySelector('form')).toBeNull()
  })

  // Red until the PDFs are added to public/downloads, on purpose: without them
  // every download button on the site is a 404.
  it.each(GUIDES)('has the PDF for $title in public/', (guide) => {
    const file = join(process.cwd(), 'public', guide.href)
    expect(existsSync(file), `${guide.href} is missing`).toBe(true)
    expect(readFileSync(file).subarray(0, 5).toString()).toBe('%PDF-')
  })
})

describe('old product pages', () => {
  it('lead to the same guide, now free', () => {
    expect(guideRedirect('/products/cmwa6r1in0001ax2gu07xarto')).toBe('/guides#the-one-swap-kitchen')
    expect(guideRedirect('/products/cmwa6r1sm0003ax2gq4hry640')).toBe('/guides')
    expect(guideRedirect('/products/anything-else')).toBeNull()
  })

  it('wins over the Shopify switch, so a free guide never opens a store page', () => {
    const proxy = readFileSync(join(process.cwd(), 'proxy.ts'), 'utf8')
    expect(proxy).toMatch(/guideRedirect\(pathname\) \?\? shopifyRedirect\(/)
  })
})

describe('guidesFor', () => {
  it.each([
    ['kitchen', 'the-one-swap-kitchen'],
    ['personal-care', 'the-plastic-free-bathroom-field-guide'],
    ['Ten shampoo bars', 'the-plastic-free-bathroom-field-guide'],
    ['cleaning', 'the-waste-audit-workbook'],
    ['', 'the-waste-audit-workbook'],
  ])('puts the closest guide first for "%s" and keeps the rest', (about, slug) => {
    const found = guidesFor(about)
    expect(found[0].slug).toBe(slug)
    expect(found.map((g) => g.slug).sort()).toEqual(GUIDES.map((g) => g.slug).sort())
  })
})

describe('quiz results with nothing for sale', () => {
  it('recommends the free guides, best match first', () => {
    render(<QuizResults visibleId="abc" products={[]} area="kitchen" />)
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings[0]).toBe('The One-Swap Kitchen')
    expect(headings).toHaveLength(GUIDES.length)
    expect(screen.queryByText(/\$\d|add to cart/i)).toBeNull()
  })
})

describe('store pages while nothing is for sale', () => {
  beforeEach(() => {
    count.mockReset()
  })

  it('sends shoppers to the guides', async () => {
    count.mockResolvedValue(0)
    await expect(redirectWhenNothingForSale()).rejects.toThrow('REDIRECT /guides')
  })

  it('opens again as soon as there is a product to sell', async () => {
    count.mockResolvedValue(1)
    await expect(redirectWhenNothingForSale()).resolves.toBeUndefined()
  })

  it('leaves the page alone when the database is down', async () => {
    count.mockRejectedValue(new Error('no database'))
    await expect(redirectWhenNothingForSale()).resolves.toBeUndefined()
  })
})

// The claims this change made untrue, on every page a visitor can open.
describe('copy', () => {
  it.each([
    'app/page.tsx',
    'app/about-us/page.tsx',
    'app/faq/page.tsx',
    'app/sustainability/page.tsx',
    'app/free-guide/page.tsx',
    'app/community/join/page.tsx',
    'app/auth/signup/page.tsx',
    'app/cart/CartPageClient.tsx',
    'components/home/HeroSection.tsx',
    'components/announcement-bar.tsx',
    'components/site-footer.tsx',
    'components/blogs/shop-guide.tsx',
    'components/guides-and-tips/subjects.ts',
    'config/site.ts',
    'public/llms.txt',
  ])('%s no longer says the guides are sold', (file) => {
    const source = readFileSync(join(process.cwd(), file), 'utf8')
    expect(source).not.toMatch(
      /from \$7|paid guide|paid follow-up|the moment you pay|we sell PDF|sells its own|earns? points|Guides start at/i,
    )
  })
})
