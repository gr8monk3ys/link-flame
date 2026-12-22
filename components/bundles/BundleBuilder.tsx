"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { BundleProductSelector } from "./BundleProductSelector"
import { pickCount } from "./BundleCard"
import { BundleSummary } from "./BundleSummary"
import { toast } from "sonner"
import { apiErrorMessage, csrfHeaders, fetchCsrfToken } from "@/lib/csrf-client"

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

interface BundleProduct {
  id: string
  productId: string
  product: Product
  isRequired: boolean
  isDefault: boolean
  maxQuantity: number
  effectivePrice: number
}

interface Bundle {
  id: string
  title: string
  slug: string
  description: string | null
  image: string | null
  discountPercent: number
  isCustomizable: boolean
  minItems: number | null
  maxItems: number | null
  category: string | null
  products: BundleProduct[]
  availableProducts: Product[]
  pricing: {
    basePrice: number
    discountedPrice: number
    savings: number
    discountPercent: number
  }
}

interface SelectedItem {
  productId: string
  quantity: number
}

interface BundleBuilderProps {
  bundle: Bundle
}

export function BundleBuilder({ bundle }: BundleBuilderProps) {
  const router = useRouter()
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([])
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  // Initialize with default and required items
  useEffect(() => {
    const initialItems: SelectedItem[] = bundle.products
      .filter((bp) => bp.isRequired || bp.isDefault)
      .map((bp) => ({
        productId: bp.productId,
        quantity: 1,
      }))

    setSelectedItems(initialItems)
  }, [bundle.products])

  // Calculate total items
  const totalItems = selectedItems.reduce((sum, item) => sum + item.quantity, 0)

  // Get all products for the summary
  const allProducts = [
    ...bundle.products.map((bp) => bp.product),
    ...bundle.availableProducts,
  ]

  // Handle add to cart
  const handleAddToCart = async () => {
    // Validate minimum items
    if (bundle.minItems && totalItems < bundle.minItems) {
      toast.error(`Please select at least ${bundle.minItems} items`)
      return
    }

    // Validate maximum items
    if (bundle.maxItems && totalItems > bundle.maxItems) {
      toast.error(`Maximum ${bundle.maxItems} items allowed`)
      return
    }

    setIsAddingToCart(true)

    try {
      // The route validates the CSRF double-submit token (403 without it).
      const csrfToken = await fetchCsrfToken()
      const response = await fetch(`/api/bundles/${bundle.slug}/add-to-cart`, {
        method: "POST",
        headers: csrfHeaders(csrfToken, { "Content-Type": "application/json" }),
        body: JSON.stringify({ selectedItems }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(apiErrorMessage(data) ?? "Failed to add bundle to cart")
      }

      toast.success(data.message || "Bundle added to cart")

      // Optionally refresh or redirect
      router.refresh()
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Error adding bundle to cart:", error)
      }
      toast.error(error instanceof Error ? error.message : "Failed to add bundle to cart")
    } finally {
      setIsAddingToCart(false)
    }
  }

  const pick = pickCount(bundle.minItems, bundle.maxItems)

  return (
    <div className="pb-20">
      <Link href="/bundles" className="link tap mb-6 font-bold">
        All bundles
      </Link>

      <header className="grid items-center gap-x-14 gap-y-8 pb-10 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h1>{bundle.title}</h1>
          {bundle.description && <p className="mt-5 max-w-xl text-lg">{bundle.description}</p>}
          <p className="mt-4 text-lg text-muted-foreground">
            {bundle.isCustomizable
              ? `Choose ${pick ?? "what goes in"}, and the whole bundle is ${bundle.discountPercent}% off.`
              : `${bundle.discountPercent}% off what these cost one by one.`}
          </p>
        </div>
        {bundle.image && (
          <Image
            src={bundle.image}
            alt=""
            width={900}
            height={600}
            className="aspect-3/2 w-full rounded-md object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 40vw"
          />
        )}
      </header>

      <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-[1.7fr_1fr]">
        <section aria-labelledby="bundle-items">
          <h2 id="bundle-items" className="mb-5">
            {bundle.isCustomizable ? "Choose what goes in" : "What is in it"}
          </h2>
          <BundleProductSelector
            bundleProducts={bundle.products}
            availableProducts={bundle.isCustomizable ? bundle.availableProducts : []}
            selectedItems={selectedItems}
            onSelectionChange={setSelectedItems}
            maxItems={bundle.maxItems}
          />
        </section>

        <BundleSummary
          discountPercent={bundle.discountPercent}
          selectedItems={selectedItems}
          products={allProducts}
          minItems={bundle.minItems}
          maxItems={bundle.maxItems}
          isLoading={isAddingToCart}
          onAddToCart={handleAddToCart}
        />
      </div>
    </div>
  )
}
