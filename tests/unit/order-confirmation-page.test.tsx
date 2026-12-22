import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

const search = vi.hoisted(() => ({ value: '' }))
const clearCart = vi.hoisted(() => vi.fn())

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(search.value),
}))
vi.mock('@/lib/providers/CartProvider', () => ({
  useCart: () => ({ clearCart }),
}))

import OrderConfirmationPage from '@/app/order-confirmation/page'

describe('order confirmation page', () => {
  beforeEach(() => {
    clearCart.mockClear()
    search.value = ''
  })

  it('does not claim an order, or empty the cart, when it was opened without a checkout session', () => {
    render(<OrderConfirmationPage />)

    expect(screen.queryByRole('heading', { name: 'Order confirmed' })).not.toBeInTheDocument()
    expect(screen.queryByText(/confirmation email is on its way/i)).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'No order to show' })).toBeInTheDocument()
    expect(clearCart).not.toHaveBeenCalled()
  })

  it('confirms the order and empties the cart when Stripe sends the shopper back', () => {
    search.value = 'session_id=cs_test_123'
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 404 })))

    render(<OrderConfirmationPage />)

    expect(screen.getByRole('heading', { name: 'Order confirmed' })).toBeInTheDocument()
    expect(clearCart).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
