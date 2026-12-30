import { afterEach, expect, it, vi } from 'vitest'

const order = {
  id: 'order-1',
  userId: 'guest_1',
  status: 'pending',
  amount: 10,
  customerEmail: 'ada@example.com',
  customerName: 'Ada',
  items: [{ productId: 'p1', quantity: 1, price: 10, title: 'Soap', product: null }],
}
const mocks = vi.hoisted(() => ({ sendOrderConfirmation: vi.fn(), findUnique: vi.fn() }))

vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'Stripe-Signature': 'sig' }) }))
vi.mock('@/lib/prisma', () => ({
  prisma: { order: { findUnique: mocks.findUnique }, $transaction: async () => order },
}))
vi.mock('@/lib/stripe-webhook-secret', () => ({ readWebhookSecret: () => 'whsec_test' }))
vi.mock('@/lib/stripe-server', () => ({
  getStripe: () => ({
    webhooks: {
      constructEvent: () => ({
        id: 'evt_1',
        type: 'checkout.session.completed',
        data: { object: { id: 'cs_1', metadata: {} } },
      }),
    },
  }),
}))
vi.mock('@/lib/email', () => ({
  isEmailConfigured: () => true,
  sendOrderConfirmation: mocks.sendOrderConfirmation,
  sendOutOfStockRefundEmail: vi.fn(),
}))
vi.mock('@/lib/loyalty', () => ({}))
vi.mock('@/lib/impact', () => ({}))
vi.mock('@/lib/gift-cards', () => ({ GIFT_CARD_CHECKOUT_TYPE: 'gift_card' }))
vi.mock('@/lib/digital-downloads', () => ({ getOrderDownloads: async () => [] }))
vi.mock('@/lib/printful', () => ({ submitPrintfulOrder: vi.fn() }))

import { POST } from '@/app/api/webhook/route'

afterEach(() => vi.restoreAllMocks())

// Sentry keeps what is logged as the steps before an error.
it('logs a failed order confirmation without the customer email', async () => {
  const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
  mocks.findUnique.mockResolvedValue(order)
  mocks.sendOrderConfirmation.mockResolvedValue({ success: false, error: 'mail service down' })

  const response = await POST(new Request('https://shop.example/api/webhook', { method: 'POST', body: '{}' }))

  expect(response.status).toBe(200)
  const text = JSON.stringify(logged.mock.calls)
  expect(text).toContain('Failed to send order confirmation email')
  expect(text).toContain('order-1')
  expect(text).not.toContain('ada@example.com')
})
