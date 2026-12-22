"use client"

import { useMemo } from "react"

import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/utils"
import { BundleProgress } from "./BundleProgress"

interface SelectedItem {
  productId: string
  quantity: number
}

interface Product {
  id: string
  title: string
  price: number
  salePrice: number | null
}

interface BundleSummaryProps {
  discountPercent: number
  selectedItems: SelectedItem[]
  products: Product[]
  minItems: number | null
  maxItems: number | null
  isLoading?: boolean
  onAddToCart: () => void
}

export function BundleSummary({
  discountPercent,
  selectedItems,
  products,
  minItems,
  maxItems,
  isLoading = false,
  onAddToCart,
}: BundleSummaryProps) {
  // Create a product lookup map
  const productMap = useMemo(() => {
    return new Map(products.map((p) => [p.id, p]))
  }, [products])

  // Calculate totals
  const { itemsWithDetails, subtotal, discountAmount, total, totalItems } = useMemo(() => {
    const items = selectedItems
      .map((item) => {
        const product = productMap.get(item.productId)
        if (!product) return null

        const effectivePrice = product.salePrice || product.price
        const lineTotal = effectivePrice * item.quantity

        return {
          ...item,
          product,
          effectivePrice,
          lineTotal,
        }
      })
      .filter(Boolean) as Array<{
        productId: string
        quantity: number
        product: Product
        effectivePrice: number
        lineTotal: number
      }>

    const sub = items.reduce((sum, item) => sum + item.lineTotal, 0)
    const discount = sub * (discountPercent / 100)
    const tot = sub - discount
    const count = items.reduce((sum, item) => sum + item.quantity, 0)

    return {
      itemsWithDetails: items,
      subtotal: sub,
      discountAmount: discount,
      total: tot,
      totalItems: count,
    }
  }, [selectedItems, productMap, discountPercent])

  // Check if bundle requirements are met
  const min = minItems || 1
  const meetsMinimum = totalItems >= min
  const exceedsMaximum = maxItems ? totalItems > maxItems : false
  const canAddToCart = meetsMinimum && !exceedsMaximum && !isLoading

  return (
    <section aria-labelledby="bundle-summary" className="border-2 border-foreground p-5 sm:p-7 lg:sticky lg:top-28">
      <h2 id="bundle-summary" className="text-card-title">Your bundle</h2>

      {itemsWithDetails.length > 0 && (
        <>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {itemsWithDetails.map((item) => (
              <li key={item.productId} className="flex justify-between gap-4 py-2.5">
                <span>
                  {item.product.title}
                  {item.quantity > 1 && ` x ${item.quantity}`}
                </span>
                <span className="tabular-nums">{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 tabular-nums [&>div]:flex [&>div]:justify-between [&>div]:gap-4">
            <div>
              <dt>Bought separately</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="font-bold text-success">
              <dt>{discountPercent}% off for the bundle</dt>
              <dd>-{formatPrice(discountAmount)}</dd>
            </div>
            <div className="items-baseline border-t-2 border-foreground pt-3">
              <dt className="text-lg font-bold">Total</dt>
              <dd data-voice="display" className="font-display text-4xl leading-none">{formatPrice(total)}</dd>
            </div>
          </dl>
        </>
      )}

      <div className="mt-5">
        <BundleProgress currentItems={totalItems} minItems={minItems} maxItems={maxItems} />
      </div>

      <Button className="mt-5 w-full" size="lg" onClick={onAddToCart} disabled={!canAddToCart}>
        {isLoading ? "Adding…" : "Add the bundle to cart"}
      </Button>
    </section>
  )
}
