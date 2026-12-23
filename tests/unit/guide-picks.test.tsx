import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import GuidePage, { generateStaticParams } from '@/app/guides/[slug]/page'
import { PickList } from '@/components/guides/pick-list'
import { AFFILIATE_LINKS } from '@/config/affiliate-links'
import { GUIDES } from '@/config/guides'
import { PICKS, PICKS_READ_ON, picksFor } from '@/config/picks'
import { getSwap } from '@/lib/swaps'

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT FOUND')
  },
}))

const page = async (slug: string) => render(await GuidePage({ params: Promise.resolve({ slug }) }))

describe('product picks data', () => {
  it('gives every pick an outside test that can be read, and a drawback', () => {
    for (const pick of PICKS) {
      expect(pick.tests.length, pick.slug).toBeGreaterThan(0)
      expect(pick.drawbacks.length, pick.slug).toBeGreaterThan(0)
      expect(pick.price, pick.slug).toMatch(/^\$\d/)
      for (const url of [pick.url, ...pick.tests.map((test) => test.url)]) {
        expect(url).toMatch(/^https:\/\/\S+$/)
      }
      // The shop that sells it cannot also be the independent test.
      for (const test of pick.tests) {
        expect(new URL(test.url).hostname).not.toBe(new URL(pick.url).hostname)
      }
    }
    expect(PICKS_READ_ON).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('has unique slugs, each on a guide that exists', () => {
    const slugs = PICKS.map((pick) => pick.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const pick of PICKS) {
      expect(GUIDES.map((guide) => guide.slug)).toContain(pick.guide)
    }
  })

  it('never claims Link Flame tested, tried or used a product', () => {
    for (const pick of PICKS) {
      const text = [pick.priceNote, ...pick.drawbacks, ...pick.tests.map((t) => t.found)].join(' ')
      expect(text, pick.slug).not.toMatch(/\b(we|our|us)\b/i)
    }
  })

  it('sends a pick that is also a checked swap to the same shop page', () => {
    // One slug, one affiliate link: both pages must mean the same product.
    const shared = PICKS.filter((pick) => getSwap(pick.slug))
    expect(shared.length).toBeGreaterThan(0)
    for (const pick of shared) expect(getSwap(pick.slug)?.url).toBe(pick.url)
  })
})

describe('affiliate links', () => {
  it('ships with none until a program has accepted the shop', () => {
    expect(AFFILIATE_LINKS).toEqual({})
  })
})

describe('a guide page', () => {
  it('has a page for every guide', () => {
    expect(generateStaticParams()).toEqual(GUIDES.map(({ slug }) => ({ slug })))
  })

  it.each(GUIDES)('offers $title as a free download', async (guide) => {
    await page(guide.slug)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(guide.title)
    expect(screen.getByRole('link', { name: /download/i })).toHaveAttribute('href', guide.href)
  })

  it('shows each pick with its test linked and its drawbacks', async () => {
    const guide = 'the-one-swap-kitchen'
    await page(guide)
    for (const pick of picksFor(guide)) {
      const row = within(screen.getByRole('listitem', { name: pick.name }))
      for (const test of pick.tests) {
        expect(row.getByRole('link', { name: new RegExp(test.by) })).toHaveAttribute('href', test.url)
      }
      for (const drawback of pick.drawbacks) expect(row.getByText(drawback)).toBeInTheDocument()
    }
    expect(screen.getByText(/we have not tested/i)).toBeInTheDocument()
  })

  it('says the audit needs nothing bought', async () => {
    const { container } = await page('the-waste-audit-workbook')
    expect(screen.getByRole('heading', { name: /nothing to buy/i })).toBeInTheDocument()
    expect(container.textContent).not.toMatch(/\$\d/)
  })

  it('does not exist for an unknown guide', async () => {
    await expect(page('no-such-guide')).rejects.toThrow('NOT FOUND')
  })
})

describe('paid links on a pick', () => {
  const [pick, other] = PICKS as [(typeof PICKS)[number], (typeof PICKS)[number]]

  it('are ordinary links with no disclosure while no program is joined', () => {
    const { container } = render(<PickList picks={PICKS} />)
    expect(container.textContent).not.toMatch(/paid link|commission|affiliate/i)
    expect(container.querySelector('a[rel*="sponsored"]')).toBeNull()
  })

  it('are disclosed beside the paid link, and nowhere else', () => {
    const links = { [pick.slug]: 'https://network.example/r/1' }
    render(<PickList picks={[pick, other]} links={links} />)
    const paid = within(screen.getByRole('listitem', { name: pick.name }))
    const link = paid.getByRole('link', { name: new RegExp(`at ${pick.seller}`) })
    expect(link).toHaveAttribute('href', 'https://network.example/r/1')
    expect(link).toHaveAttribute('rel', 'sponsored nofollow noopener')
    expect(paid.getByText(/paid link.*commission/i)).toBeInTheDocument()

    const unpaid = screen.getByRole('listitem', { name: other.name })
    expect(unpaid.textContent).not.toMatch(/paid|commission/i)
  })
})
