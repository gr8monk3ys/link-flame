import { Metadata } from "next"
import Link from "next/link"

import { BundleCard } from "@/components/bundles/BundleCard"
import { labelTitle, productLabel } from "@/components/matchbox/labels"
import { Matchbox } from "@/components/matchbox/Matchbox"
import { ProductThumb } from "@/components/matchbox/ProductThumb"
import { Button } from "@/components/ui/button"
import { forSaleWhere } from "@/lib/fulfillment"
import { prisma } from "@/lib/prisma"
import { formatPrice } from "@/lib/utils"

export const metadata: Metadata = {
  alternates: { canonical: "/bundles" },
  title: "Product Bundles",
  description:
    "Link Flame guides sold together, for less than buying each one.",
}

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic'

async function getBundles() {
  const bundles = await prisma.bundle.findMany({
    where: { isActive: true },
    include: {
      products: {
        include: {
          product: {
            select: {
              id: true,
              title: true,
              price: true,
              salePrice: true,
              image: true,
              category: true,
            },
          },
        },
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  // Calculate pricing for each bundle
  return bundles.map((bundle) => {
    const products = bundle.products.map(bp => ({
      ...bp,
      product: { ...bp.product, price: Number(bp.product.price), salePrice: bp.product.salePrice ? Number(bp.product.salePrice) : null },
    }))
    const basePrice = products.reduce((sum, bp) => {
      const productPrice = bp.product.salePrice || bp.product.price
      return sum + productPrice * bp.maxQuantity
    }, 0)

    const discountedPrice = basePrice * (1 - bundle.discountPercent / 100)
    const savings = basePrice - discountedPrice

    return {
      ...bundle,
      products,
      calculatedPricing: {
        basePrice: Number(basePrice.toFixed(2)),
        discountedPrice: Number(discountedPrice.toFixed(2)),
        savings: Number(savings.toFixed(2)),
      },
    }
  })
}

const SET = /starter set/i

/** The guides, split into the ready-made set and the ones that go in it. */
async function getGuideSet() {
  const guides = await prisma.product.findMany({
    where: { ...forSaleWhere(), category: "Guides" },
    select: { id: true, title: true, price: true, salePrice: true, image: true },
    orderBy: { price: "asc" },
  })
  const priced = guides.map((guide) => ({ ...guide, now: Number(guide.salePrice ?? guide.price) }))
  const set = priced.find((guide) => SET.test(guide.title))
  const parts = priced.filter((guide) => guide !== set)
  return set && parts.length > 0 ? { set, parts, separately: parts.reduce((sum, part) => sum + part.now, 0) } : null
}

/** No bundle on sale: the set of guides is the one thing we sell together, so show that. */
async function GuideSet() {
  const found = await getGuideSet()

  if (!found) {
    return (
      <div className="pb-20 lg:pt-6">
        <h1>No bundles right now</h1>
        <p className="mt-4 text-lg text-muted-foreground">Everything we sell is sold on its own.</p>
        <Button asChild size="lg" className="mt-7">
          <Link href="/products">See the shop</Link>
        </Button>
      </div>
    )
  }

  const { set, parts, separately } = found
  const saving = separately - set.now

  return (
    <div className="grid items-center gap-x-20 gap-y-12 pb-20 lg:grid-cols-[1.15fr_1fr] lg:py-10">
      <Matchbox
        {...productLabel(set.title)}
        title={labelTitle(set.title)}
        bottom={`Contents: ${parts.length} PDF guides`}
        open={24}
      />
      <div>
        <h1>One bundle: all the guides</h1>
        <p className="mt-5 text-lg text-muted-foreground">
          {set.title} is every guide we sell, in one purchase.
        </p>
        <ul className="mt-6 divide-y divide-border border-y-2 border-foreground">
          {parts.map((part) => (
            <li key={part.id}>
              <Link
                href={`/products/${part.id}`}
                className="group grid grid-cols-[4rem_1fr_auto] items-center gap-4 py-3"
              >
                <ProductThumb title={part.title} image={part.image} className="w-full" />
                <span className="font-bold leading-snug underline-offset-4 group-hover:underline">{part.title}</span>
                <span className="tabular-nums">{formatPrice(part.now)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <p className="mt-0!">
            <span data-voice="display" className="block font-display text-5xl leading-none text-primary">
              {formatPrice(set.now)}
            </span>
            {saving > 0 && (
              <span className="mt-1 block text-muted-foreground">
                {formatPrice(saving)} less than {formatPrice(separately)} one by one
              </span>
            )}
          </p>
          <Button asChild size="lg">
            <Link href={`/products/${set.id}`}>See the set</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

export default async function BundlesPage() {
  const bundles = await getBundles()

  if (bundles.length === 0) return <GuideSet />

  return (
    <div className="pb-20">
      <h1>Bundles</h1>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">
        Things that go together, for less than buying each one.
      </p>
      <ul className="mt-9 border-t-2 border-foreground">
        {bundles.map((bundle) => (
          <li key={bundle.id} className="border-b border-border">
            <BundleCard bundle={bundle} />
          </li>
        ))}
      </ul>
    </div>
  )
}
