import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import AdminProductsPage from '@/app/admin/products/page'

describe('admin products page', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lists the products the API returns', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          success: true,
          data: [
            { id: 'p1', title: 'The Swap Starter Set', price: 19, salePrice: null, inventory: 0, category: 'Guides', image: '/a.png' },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    )
    vi.stubGlobal('fetch', fetchMock)

    render(<AdminProductsPage />)

    expect(await screen.findByText('The Swap Starter Set')).toBeInTheDocument()
    // There is no DELETE /api/products/[id]; a delete button could only fail.
    expect(screen.queryByRole('button', { name: /Delete/ })).not.toBeInTheDocument()
  })
})
