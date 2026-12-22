import Image from "next/image"
import Link from "next/link"

import { ProductThumb } from "@/components/matchbox/ProductThumb"
import { formatPrice } from "@/lib/utils"

interface BundleProduct {
  id: string
  product: {
    id: string
    title: string
    price: number
    salePrice: number | null
    image: string
    category: string
  }
  isRequired: boolean
  isDefault: boolean
  maxQuantity: number
}

interface BundleCardProps {
  bundle: {
    id: string
    title: string
    slug: string
    description: string | null
    image: string | null
    discountPercent: number
    isCustomizable: boolean
    minItems: number | null
    maxItems: number | null
    products: BundleProduct[]
    calculatedPricing?: {
      basePrice: number
      discountedPrice: number
      savings: number
    }
  }
}

/** "4 items", "3 to 5 items": how many you choose. */
export function pickCount(min: number | null, max: number | null): string | null {
  if (!min) return null
  return max && max !== min ? `${min} to ${max} items` : `${min} ${min === 1 ? "item" : "items"}`
}

/** One bundle as a row: what is in it, by picture and by name, and what it costs. */
export function BundleCard({ bundle }: BundleCardProps) {
  const pricing = bundle.calculatedPricing
  const names = bundle.products.map((bp) => bp.product.title)
  const pick = pickCount(bundle.minItems, bundle.maxItems)

  return (
    <Link
      href={`/bundles/${bundle.slug}`}
      className="group grid items-center gap-x-10 gap-y-5 py-7 md:grid-cols-[minmax(0,18rem)_1fr_auto]"
    >
      {bundle.image ? (
        <Image
          src={bundle.image}
          alt=""
          width={576}
          height={384}
          className="aspect-3/2 w-full rounded-md object-cover"
          sizes="(max-width: 768px) 100vw, 288px"
        />
      ) : (
        <span className="grid grid-cols-4 gap-2 md:grid-cols-2">
          {bundle.products.slice(0, 4).map((bp) => (
            <ProductThumb key={bp.id} title={bp.product.title} image={bp.product.image} className="w-full" />
          ))}
        </span>
      )}
      <span>
        <h2 className="text-card-title underline-offset-4 group-hover:underline">{bundle.title}</h2>
        {bundle.description && <span className="mt-2 line-clamp-2 max-w-xl">{bundle.description}</span>}
        <span className="mt-2 block max-w-xl text-muted-foreground">
          {bundle.isCustomizable
            ? `You choose${pick ? ` ${pick}` : " what goes in"}.`
            : `${names.length} ${names.length === 1 ? "product" : "products"}: ${names.join(", ")}.`}
        </span>
      </span>
      {pricing && (
        <span className="md:text-right">
          <span data-voice="display" className="block font-display text-4xl leading-none text-primary">
            {formatPrice(pricing.discountedPrice)}
          </span>
          {pricing.savings > 0 && (
            <span className="mt-1.5 block text-muted-foreground">
              {formatPrice(pricing.savings)} less than separately
            </span>
          )}
        </span>
      )}
    </Link>
  )
}
