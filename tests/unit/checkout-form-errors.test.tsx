import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }))
vi.mock('@/lib/providers/CartProvider', () => ({
  useCart: () => ({
    cart: { items: [{ id: 'p1', title: 'The Swap Starter Set', price: 19, quantity: 1 }] },
    cartTotal: { raw: 19, formatted: '$19.00' },
  }),
}))

import CheckoutForm from '@/components/checkout/checkout-form'

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('CheckoutForm', () => {
  afterEach(() => vi.unstubAllGlobals())

  it("shows the server's message when checkout fails, not [object Object]", async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url === '/api/csrf') return json({ token: 'tok' })
        if (url === '/api/checkout') {
          return json(
            { success: false, error: { message: 'Failed to create checkout session. Please try again.' } },
            500
          )
        }
        return json({ success: false, error: { message: 'Sign in first' } }, 401)
      })
    )

    render(<CheckoutForm />)
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'demo@example.com' } })
    fireEvent.change(screen.getByLabelText('First name'), { target: { value: 'Alex' } })
    fireEvent.change(screen.getByLabelText('Last name'), { target: { value: 'Rivera' } })
    fireEvent.click(screen.getByRole('button', { name: 'Pay with Stripe' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Failed to create checkout session. Please try again.'
    )
    expect(screen.queryByText(/object Object/)).not.toBeInTheDocument()
  })
})
