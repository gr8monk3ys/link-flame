"use client"

import { useMemo, useCallback } from "react"
import { Minus, Plus } from "lucide-react"

import { ProductThumb } from "@/components/matchbox/ProductThumb"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn, formatPrice } from "@/lib/utils"

interface Product {
  id: string
  title: string
  description?: string | null
  price: number
  salePrice: number | null
  image: string
  category: string
  inventory: number
}

interface BundleProductItem {
  productId: string
  product: Product
  isRequired: boolean
  isDefault: boolean
  maxQuantity: number
}

interface SelectedItem {
  productId: string
  quantity: number
}

interface BundleProductSelectorProps {
  bundleProducts: BundleProductItem[]
  availableProducts?: Product[]
  selectedItems: SelectedItem[]
  onSelectionChange: (items: SelectedItem[]) => void
  maxItems?: number | null
}

export function BundleProductSelector({
  bundleProducts,
  availableProducts = [],
  selectedItems,
  onSelectionChange,
  maxItems,
}: BundleProductSelectorProps) {
  // Combine bundle products and available products, avoiding duplicates
  // Memoize to prevent recalculation on every render
  const allProducts = useMemo(() => {
    const bundleProductIds = new Set(bundleProducts.map((bp) => bp.productId))
    return [
      ...bundleProducts.map((bp) => ({
        ...bp.product,
        isRequired: bp.isRequired,
        isDefault: bp.isDefault,
        maxQuantity: bp.maxQuantity,
      })),
      ...availableProducts
        .filter((p) => !bundleProductIds.has(p.id))
        .map((p) => ({
          ...p,
          isRequired: false,
          isDefault: false,
          maxQuantity: 1,
        })),
    ]
  }, [bundleProducts, availableProducts])

  // Get selection info for a product - memoize for stable reference
  const getSelection = useCallback(
    (productId: string): SelectedItem | undefined => {
      return selectedItems.find((item) => item.productId === productId)
    },
    [selectedItems]
  )

  // Calculate total selected items - memoize computed value
  const totalSelected = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.quantity, 0),
    [selectedItems]
  )

  // Handle selection toggle - memoize callback
  const handleToggle = useCallback(
    (product: typeof allProducts[0]) => {
      const existing = selectedItems.find((item) => item.productId === product.id)

      if (existing) {
        // Remove from selection (if not required)
        if (!product.isRequired) {
          onSelectionChange(selectedItems.filter((item) => item.productId !== product.id))
        }
      } else {
        // Add to selection (if within max limit)
        if (!maxItems || totalSelected < maxItems) {
          onSelectionChange([
            ...selectedItems,
            { productId: product.id, quantity: 1 },
          ])
        }
      }
    },
    [selectedItems, maxItems, totalSelected, onSelectionChange]
  )

  // Handle quantity change - memoize callback
  const handleQuantityChange = useCallback(
    (productId: string, delta: number) => {
      const existing = selectedItems.find((item) => item.productId === productId)
      if (!existing) return

      const product = allProducts.find((p) => p.id === productId)
      if (!product) return

      const newQuantity = existing.quantity + delta

      // Check constraints
      if (newQuantity < 1) {
        if (!product.isRequired) {
          onSelectionChange(selectedItems.filter((item) => item.productId !== productId))
        }
        return
      }

      if (newQuantity > product.maxQuantity) return

      // Check max items
      if (delta > 0 && maxItems && totalSelected >= maxItems) return

      onSelectionChange(
        selectedItems.map((item) =>
          item.productId === productId
            ? { ...item, quantity: newQuantity }
            : item
        )
      )
    },
    [selectedItems, allProducts, maxItems, totalSelected, onSelectionChange]
  )

  return (
    <ul className="divide-y divide-border border-y-2 border-foreground">
      {allProducts.map((product) => {
        const selection = getSelection(product.id)
        const isSelected = !!selection
        const effectivePrice = product.salePrice || product.price
        const isOutOfStock = product.inventory === 0
        const canAdd = !maxItems || totalSelected < maxItems || isSelected
        const note = product.isRequired ? "Always included" : isOutOfStock ? "Out of stock" : product.category
        const checkboxId = `bundle-item-${product.id}`

        return (
          <li key={product.id} className="grid grid-cols-[1.25rem_5rem_1fr_auto] items-center gap-x-4 py-4 sm:grid-cols-[1.25rem_7rem_1fr_auto] sm:gap-x-6">
            <Checkbox
              id={checkboxId}
              checked={isSelected}
              onCheckedChange={() => handleToggle(product)}
              disabled={isOutOfStock || product.isRequired || (!isSelected && !canAdd)}
              aria-label={`Select ${product.title}`}
            />
            {/* The picture and the name tick the box too: a bigger target than the box alone. */}
            <label
              htmlFor={checkboxId}
              className={cn(
                "col-span-2 grid grid-cols-subgrid items-center",
                !isOutOfStock && !product.isRequired && "cursor-pointer"
              )}
            >
              <ProductThumb title={product.title} image={product.image} className={cn("w-full", isOutOfStock && "opacity-50")} />
              <span>
                <span className="block font-bold leading-snug sm:text-lg">{product.title}</span>
                <span className="block text-muted-foreground">{note}</span>
              </span>
            </label>
            <span className="text-right tabular-nums">
              <span className="font-bold">{formatPrice(effectivePrice)}</span>
              {product.salePrice != null && product.salePrice < product.price && (
                <s className="block text-muted-foreground">{formatPrice(product.price)}</s>
              )}
            </span>

            {/* With a limit of one, the tick box says it all. */}
            {isSelected && product.maxQuantity > 1 && (
              <div className="col-span-2 col-start-3 mt-3 flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleQuantityChange(product.id, -1)}
                  disabled={selection.quantity <= 1}
                  aria-label={`Decrease quantity of ${product.title}`}
                >
                  <Minus className="size-4" />
                </Button>
                <span className="w-8 text-center font-bold tabular-nums" aria-live="polite">
                  {selection.quantity}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleQuantityChange(product.id, 1)}
                  disabled={
                    selection.quantity >= product.maxQuantity ||
                    (maxItems ? totalSelected >= maxItems : false)
                  }
                  aria-label={`Increase quantity of ${product.title}`}
                >
                  <Plus className="size-4" />
                </Button>
                <span className="text-muted-foreground">up to {product.maxQuantity}</span>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
