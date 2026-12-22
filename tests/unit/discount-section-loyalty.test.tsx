import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import { DiscountSection } from '@/components/checkout/DiscountSection'

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('DiscountSection loyalty points', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('hides the points slider from a shopper with no points to spend', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ success: false }, 401)))

    render(<DiscountSection cartTotal={19} onDiscountChange={vi.fn()} />)

    expect(await screen.findByLabelText('Gift card')).toBeInTheDocument()
    expect(screen.queryByText('Loyalty points')).not.toBeInTheDocument()
  })

  it('offers the slider once the member has points', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ success: true, data: { availablePoints: 600 } })))

    render(<DiscountSection cartTotal={19} onDiscountChange={vi.fn()} />)

    expect(await screen.findByText('600 available')).toBeInTheDocument()
  })
})
