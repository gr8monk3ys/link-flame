import Link from 'next/link'

import { Matchbox } from '@/components/matchbox/Matchbox'
import { labelTitle, productLabel } from '@/components/matchbox/labels'
import { Button } from '@/components/ui/button'
import { forSaleWhere } from '@/lib/fulfillment'
import { prisma } from '@/lib/prisma'
import { formatPrice } from '@/lib/utils'

async function getFeaturedProducts() {
  try {
    const products = await prisma.product.findMany({
      where: {
        ...forSaleWhere(),
        inventory: { gt: 0 },
      },
      orderBy: [{ featured: 'desc' }, { price: 'asc' }],
      take: 8,
      select: { id: true, title: true, subtitle: true, price: true, salePrice: true },
    })

    return products
      .map((p) => ({
        ...p,
        price: Number(p.price),
        salePrice: p.salePrice === null ? null : Number(p.salePrice),
      }))
      .sort((a, b) => a.price - b.price)
  } catch {
    return []
  }
}

export async function FeaturedProducts() {
  const products = await getFeaturedProducts()

  if (products.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="guides-heading" className="py-16 lg:py-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h2 id="guides-heading">Our guides</h2>
          <p className="mt-3 max-w-xl text-lg text-muted-foreground">
            PDFs we write ourselves. Buy one, download it straight away, and keep it.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/products">All guides</Link>
        </Button>
      </div>

      <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => {
          const label = productLabel(product.title)
          return (
            <li key={product.id}>
              <Link href={`/products/${product.id}`} className="group block">
                <Matchbox {...label} title={labelTitle(product.title)} bottom="PDF guide" peek />
                <span className="mt-4 flex items-start justify-between gap-4">
                  <h3 className="underline-offset-4 group-hover:underline">{product.title}</h3>
                  <span data-voice="display" className="font-display text-[1.625rem] leading-none text-primary">
                    {formatPrice(product.salePrice ?? product.price).replace(/\.00$/, '')}
                  </span>
                </span>
                {product.subtitle ? (
                  <span className="mt-2 block text-muted-foreground">{product.subtitle}</span>
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default FeaturedProducts
