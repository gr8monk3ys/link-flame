import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/auth', () => ({ getServerAuth: vi.fn(async () => ({ userId: 'u1' })) }))
vi.mock('@/lib/csrf', () => ({ validateCsrfToken: vi.fn(async () => true) }))
vi.mock('@/lib/session', () => ({
  getExistingGuestSessionId: vi.fn(async () => null),
  clearGuestSession: vi.fn(),
}))
vi.mock('@/lib/prisma', () => ({ prisma: {} }))
vi.mock('@/lib/logger', () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }))

import { POST } from '@/app/api/cart/migrate/route'
import { checkStrictRateLimit, getIdentifier } from '@/lib/rate-limit'

describe('POST /api/cart/migrate rate limit', () => {
  it("does not use up the shopper's checkout allowance", async () => {
    // The cart provider calls migrate on every full page load while signed in.
    for (let i = 0; i < 6; i++) {
      await POST(new Request('http://localhost/api/cart/migrate', { method: 'POST' }))
    }

    const checkoutKey = getIdentifier(new Request('http://localhost/api/checkout'), 'u1')
    const { success } = await checkStrictRateLimit(checkoutKey)
    expect(success).toBe(true)
  })
})
