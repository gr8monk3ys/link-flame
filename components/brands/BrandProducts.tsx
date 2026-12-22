import Link from 'next/link'

import { ProductThumb } from '@/components/matchbox/ProductThumb'
import { formatNumber, formatPrice } from '@/lib/utils'

export interface BrandProduct {
  id: string
  title: string
  description: string | null
  price: number
  salePrice: number | null
  image: string
  category: string
  inventory: number
  featured: boolean
  isPlasticFree?: boolean
  isVegan?: boolean
  isCrueltyFree?: boolean
  isOrganicCertified?: boolean
  averageRating: number | null
  reviewCount: number
}

export interface BrandProductsProps {
  products: BrandProduct[]
  brandName: string
}

function facts(product: BrandProduct): string {
  return [
    product.inventory <= 0 && 'out of stock',
    product.isPlasticFree && 'plastic-free',
    product.isVegan && 'vegan',
    product.isCrueltyFree && 'cruelty-free',
    product.isOrganicCertified && 'certified organic',
    product.averageRating &&
      `${formatNumber(product.averageRating, 1)} out of 5 from ${product.reviewCount} ${product.reviewCount === 1 ? 'review' : 'reviews'}`,
  ]
    .filter(Boolean)
    .join(', ')
}

export function BrandProducts({ products, brandName }: BrandProductsProps) {
  return (
    <section aria-labelledby="brand-products" className="border-t-2 border-foreground pt-10">
      <h2 id="brand-products">
        {products.length > 0 ? `From ${brandName}, in the shop` : `We sell nothing from ${brandName} yet`}
      </h2>
      {products.length === 0 ? (
        <Link href="/swaps" className="link tap mt-5 font-bold">
          See the swaps we checked from other brands
        </Link>
      ) : (
        <ul className="mt-6 divide-y divide-border">
          {products.map((product) => {
            const now = product.salePrice || product.price
            return (
              <li key={product.id}>
                <Link
                  href={`/products/${product.id}`}
                  className="group grid grid-cols-[6rem_1fr_auto] items-center gap-x-5 py-5 sm:grid-cols-[8rem_1fr_auto] sm:gap-x-8"
                >
                  <ProductThumb title={product.title} image={product.image} className="w-full" />
                  <span>
                    <span className="block text-xl font-bold leading-snug underline-offset-4 group-hover:underline">
                      {product.title}
                    </span>
                    <span className="block text-muted-foreground first-letter:uppercase">{facts(product) || product.category}</span>
                  </span>
                  <span data-voice="display" className="text-right font-display text-[1.625rem] leading-none text-primary">
                    {formatPrice(now)}
                    {now < product.price && (
                      <s className="mt-1 block font-sans text-base font-normal text-muted-foreground">
                        {formatPrice(product.price)}
                      </s>
                    )}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default BrandProducts
