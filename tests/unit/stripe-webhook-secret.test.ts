import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { readWebhookSecret, resolveWebhookSecret } from '@/lib/stripe-webhook-secret'

vi.mock('@/lib/logger', () => ({
  logger: { warn: vi.fn(), error: vi.fn(), info: vi.fn() },
}))

const DEDICATED = 'STRIPE_SUBSCRIPTION_WEBHOOK_SECRET'

describe('resolveWebhookSecret', () => {
  const original = { ...process.env }

  beforeEach(() => {
    delete process.env[DEDICATED]
    delete process.env.STRIPE_WEBHOOK_SECRET
  })

  afterEach(() => {
    process.env = { ...original }
  })

  it('prefers the route\'s own secret', () => {
    vi.stubEnv('NODE_ENV', 'production')
    process.env[DEDICATED] = 'whsec_dedicated'
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_shared'

    expect(resolveWebhookSecret(DEDICATED)).toBe('whsec_dedicated')
  })

  it('refuses the shared secret in production', () => {
    // The point of the change: one leaked secret must not be enough to forge
    // events against every webhook route.
    vi.stubEnv('NODE_ENV', 'production')
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_shared'

    expect(() => resolveWebhookSecret(DEDICATED)).toThrow(/Missing STRIPE_SUBSCRIPTION_WEBHOOK_SECRET/)
    expect(() => resolveWebhookSecret(DEDICATED)).toThrow(/refused in production/)
  })

  it('still allows the shared secret in development', () => {
    // `stripe listen` forwards to several paths under one secret locally.
    vi.stubEnv('NODE_ENV', 'development')
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_shared'

    expect(resolveWebhookSecret(DEDICATED)).toBe('whsec_shared')
  })

  it('trims whitespace pasted around the secret', () => {
    // A trailing newline in the Vercel value made every signature check fail
    // in production; Stripe signing secrets never contain whitespace.
    vi.stubEnv('NODE_ENV', 'production')
    process.env[DEDICATED] = '  whsec_dedicated\n'

    expect(resolveWebhookSecret(DEDICATED)).toBe('whsec_dedicated')
  })

  it('reads the checkout route\'s STRIPE_WEBHOOK_SECRET trimmed', () => {
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_shared\r\n'

    expect(readWebhookSecret('STRIPE_WEBHOOK_SECRET')).toBe('whsec_shared')
  })

  it('treats a whitespace-only secret as missing', () => {
    vi.stubEnv('NODE_ENV', 'production')
    process.env[DEDICATED] = '\n'

    expect(() => resolveWebhookSecret(DEDICATED)).toThrow(/Missing STRIPE_SUBSCRIPTION_WEBHOOK_SECRET/)
  })

  it('throws when nothing is configured at all', () => {
    vi.stubEnv('NODE_ENV', 'development')

    expect(() => resolveWebhookSecret(DEDICATED)).toThrow(/Missing/)
  })
})
