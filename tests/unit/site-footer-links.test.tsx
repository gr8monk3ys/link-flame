import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/components/shared/newsletter-signup', () => ({ NewsletterSignup: () => null }))
vi.mock('@/components/layout/cookie-consent', () => ({ CookieSettingsButton: () => null }))

import { SiteFooter } from '@/components/site-footer'

const STORE_PAGES = ['/account/orders', '/shipping-policy', '/return-policy']

describe('site footer', () => {
  // Link Flame sells nothing itself now: free guides and other brands' products.
  it('does not point a visitor at orders, shipping or returns', () => {
    render(<SiteFooter />)
    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    for (const page of STORE_PAGES) expect(hrefs).not.toContain(page)
    expect(screen.queryByRole('link', { name: /your orders|shipping|returns/i })).toBeNull()
  })

  it('still links the free guides, the swaps, the terms and privacy', () => {
    render(<SiteFooter />)
    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    for (const page of ['/guides', '/swaps', '/terms', '/privacy']) expect(hrefs).toContain(page)
  })

  // Anyone who bought before the change can still open their order and the policies.
  it.each([
    'app/account/orders/page.tsx',
    'app/shipping-policy/page.tsx',
    'app/return-policy/page.tsx',
  ])('keeps %s for past orders', (file) => {
    expect(existsSync(join(process.cwd(), file))).toBe(true)
  })
})
