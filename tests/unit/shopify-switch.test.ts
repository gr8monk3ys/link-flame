import { describe, expect, it, vi } from 'vitest'
import { shopifyHandle, shopifyProductUrl, shopifyRedirect } from '@/lib/shopify'

const STORE = 'https://shop.example.com'

describe('shopifyHandle', () => {
  it('matches the handles in docs/SHOPIFY_MIGRATION.md', () => {
    expect(shopifyHandle('The Waste Audit Workbook')).toBe('the-waste-audit-workbook')
    expect(shopifyHandle('The Plastic-Free Bathroom Field Guide')).toBe(
      'the-plastic-free-bathroom-field-guide',
    )
    expect(shopifyHandle('Measured, Not Promised Tote')).toBe('measured-not-promised-tote')
  })
})

describe('shopifyRedirect', () => {
  it('does nothing while no store is set', () => {
    expect(shopifyRedirect('/cart', undefined)).toBeNull()
    expect(shopifyRedirect('/products/cmwa6r1ah0000ax2g2kugf9ct', '')).toBeNull()
  })

  it('sends a live product page to the same product on Shopify', () => {
    expect(shopifyRedirect('/products/cmwa6r1ah0000ax2g2kugf9ct', STORE)).toBe(
      `${STORE}/products/the-waste-audit-workbook`,
    )
  })

  it('sends an unknown product and the shop listings to the full catalogue', () => {
    expect(shopifyRedirect('/products/unknown-id', STORE)).toBe(`${STORE}/collections/all`)
    for (const path of ['/products', '/collections', '/collections/vegan', '/bundles', '/imperfect']) {
      expect(shopifyRedirect(path, STORE)).toBe(`${STORE}/collections/all`)
    }
  })

  it('sends cart, checkout and order pages to Shopify', () => {
    expect(shopifyRedirect('/cart', STORE)).toBe(`${STORE}/cart`)
    expect(shopifyRedirect('/checkout', STORE)).toBe(`${STORE}/cart`)
    expect(shopifyRedirect('/order-confirmation', STORE)).toBe(`${STORE}/account`)
    expect(shopifyRedirect('/account/orders/abc', STORE)).toBe(`${STORE}/account`)
    expect(shopifyRedirect('/gift-cards', STORE)).toBe(`${STORE}/collections/all`)
  })

  it('leaves the content site alone', () => {
    for (const path of ['/', '/blogs/x', '/guides-and-tips/zero-waste', '/swaps', '/impact',
      '/about-us', '/free-guide', '/quiz', '/account', '/admin/blog', '/api/cart', '/productsx']) {
      expect(shopifyRedirect(path, STORE)).toBeNull()
    }
  })

  it('accepts a store URL with a trailing slash', () => {
    expect(shopifyRedirect('/cart', `${STORE}/`)).toBe(`${STORE}/cart`)
  })
})

describe('shopifyProductUrl', () => {
  it('is null without a store and the product page on Shopify with one', () => {
    expect(shopifyProductUrl('The One-Swap Kitchen', undefined)).toBeNull()
    expect(shopifyProductUrl('The One-Swap Kitchen', STORE)).toBe(
      `${STORE}/products/the-one-swap-kitchen`,
    )
  })
})

describe('sitemap after the move', () => {
  it('lists no page that now redirects to Shopify, and keeps the content', async () => {
    vi.resetModules()
    vi.doMock('@/lib/prisma', () => ({
      prisma: {
        blogPost: { findMany: async () => [{ slug: 'a-post', publishedAt: new Date() }] },
        product: { findMany: async () => [{ id: 'cmwa6r1ah0000ax2g2kugf9ct', updatedAt: new Date() }] },
      },
    }))
    vi.stubEnv('NEXT_PUBLIC_SHOPIFY_STORE_URL', STORE)
    const { default: sitemap } = await import('@/app/sitemap')
    const paths = (await sitemap()).map((e) => new URL(e.url).pathname)
    vi.unstubAllEnvs()
    vi.doUnmock('@/lib/prisma')

    expect(paths).toContain('/blogs/a-post')
    expect(paths).toContain('/swaps')
    expect(paths.filter((p) => shopifyRedirect(p, STORE))).toEqual([])
  })
})
