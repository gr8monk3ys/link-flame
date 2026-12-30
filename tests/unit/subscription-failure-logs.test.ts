import { afterEach, expect, it, vi } from 'vitest'

const send = vi.hoisted(() => vi.fn())
vi.mock('resend', () => ({
  Resend: class {
    emails = { send }
  },
}))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

// Sentry keeps what is logged as the steps before an error.
it.each([
  ['refused', () => send.mockResolvedValue({ error: { message: 'refused' } })],
  ['unreachable', () => send.mockRejectedValue(new Error('unreachable'))],
])('logs a payment failure email that was %s without the customer address', async (_, fail) => {
  vi.resetModules()
  vi.stubEnv('RESEND_API_KEY', 're_test_key')
  vi.stubEnv('EMAIL_FROM', 'shop@example.test')
  const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
  fail()

  const { sendSubscriptionPaymentFailedEmail } = await import('@/lib/email')
  const result = await sendSubscriptionPaymentFailedEmail('ada@example.com', 'SUB-1', 'Ada', 1)

  expect(result.success).toBe(false)
  const text = JSON.stringify(logged.mock.calls)
  expect(text).toContain('SUB-1')
  expect(text).not.toContain('ada@example.com')
})
