import { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { BrandFilters } from '@/components/brands/BrandFilters'
import { BrandMark } from '@/components/brands/BrandMark'
import { SWAP_LABELS } from '@/components/matchbox/labels'
import { SmallLabel } from '@/components/matchbox/Matchbox'
import { Button } from '@/components/ui/button'
import { SWAPS } from '@/config/swaps'
import { forSaleWhere } from '@/lib/fulfillment'
import { prisma } from '@/lib/prisma'
import { swapIndexDisclosure } from '@/lib/swaps'
import { cn } from '@/lib/utils'

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  alternates: { canonical: "/brands" },
  title: 'Brand Directory',
  description: 'Brands whose products we have read up on: what each one claims, what we could confirm, and what is not proven.',
  openGraph: {
    title: 'Brand Directory',
    description: 'What each brand claims, what we could confirm, and what is not proven.',
    type: 'website',
  },
}

interface BrandsPageProps {
  searchParams: Promise<{
    certification?: string
    value?: string
    page?: string
    pageSize?: string
  }>
}

async function getBrands(searchParams: {
  certification?: string
  value?: string
  page?: string
  pageSize?: string
}) {
  // Anything that is not a sensible number falls back, instead of failing the query.
  const page = Math.max(1, parseInt(searchParams.page ?? '') || 1)
  const pageSize = Math.min(48, Math.max(1, parseInt(searchParams.pageSize ?? '') || 12))

  // Build where clause
  const where: Record<string, unknown> = {
    isActive: true,
  }

  if (searchParams.certification) {
    where.certifications = {
      contains: searchParams.certification,
    }
  }

  if (searchParams.value) {
    where.values = {
      contains: searchParams.value,
    }
  }

  const [brands, total] = await Promise.all([
    prisma.brand.findMany({
      where,
      orderBy: [
        { featured: 'desc' },
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        _count: {
          select: {
            products: { where: forSaleWhere() },
          },
        },
      },
    }),
    prisma.brand.count({ where }),
  ])

  // Parse JSON fields
  const normalizedBrands = brands.map((brand) => ({
    ...brand,
    certifications: brand.certifications ? JSON.parse(brand.certifications) : [],
    values: brand.values ? JSON.parse(brand.values) : [],
    productCount: brand._count.products,
  }))

  return {
    brands: normalizedBrands,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

type BrandRow = Awaited<ReturnType<typeof getBrands>>['brands'][number]

function BrandList({ brands }: { brands: BrandRow[] }) {
  return (
    <ul className="divide-y divide-border">
      {brands.map((brand) => {
        const facts = [
          brand.headquarters,
          brand.foundedYear && `founded in ${brand.foundedYear}`,
          brand.productCount > 0 && `${brand.productCount} ${brand.productCount === 1 ? 'product' : 'products'} here`,
        ].filter(Boolean)
        return (
          <li key={brand.id}>
            <Link
              href={`/brands/${brand.slug}`}
              className="group grid grid-cols-[6rem_1fr] items-center gap-x-5 py-6 sm:grid-cols-[9rem_1fr] sm:gap-x-9"
            >
              <span className="relative block aspect-[6/5]">
                {brand.logo ? (
                  <Image src={brand.logo} alt="" fill className="object-contain" sizes="144px" />
                ) : (
                  <BrandMark name={brand.name} />
                )}
              </span>
              <span>
                <h2 className="text-card-title underline-offset-4 group-hover:underline" translate="no">
                  {brand.name}
                </h2>
                {brand.description && <span className="mt-1.5 line-clamp-2 max-w-2xl">{brand.description}</span>}
                {facts.length > 0 && <span className="mt-1 block text-muted-foreground first-letter:uppercase">{facts.join(', ')}</span>}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/** With no brand of our own to list, the brands are the ones on the checked swap pages. */
function CheckedBrands() {
  const swaps = [...SWAPS].sort((a, b) => a.brand.localeCompare(b.brand))
  return (
    <div className="pb-20">
      <section className="grid gap-x-16 gap-y-5 pb-10 lg:grid-cols-[1.2fr_1fr]">
        <h1>Brands we have read up on</h1>
        <p className="mt-0! text-lg text-muted-foreground lg:pt-3">
          Being here is not a stamp of approval. For each brand we read the claims on one product,
          then looked for proof. We do not sell any of these. {swapIndexDisclosure()}
        </p>
      </section>
      <ul className="grid border-t-2 border-foreground md:grid-cols-2 md:gap-x-16">
        {swaps.map((swap) => (
          <li key={swap.slug} className="border-b border-border">
            <Link href={`/swaps/${swap.slug}`} className="group grid grid-cols-[4.5rem_1fr] items-center gap-5 py-4">
              <SmallLabel {...SWAP_LABELS[swap.category]} />
              <span>
                <span className="block text-xl font-bold leading-snug underline-offset-4 group-hover:underline" translate="no">
                  {swap.brand}
                </span>
                <span className="block leading-snug text-muted-foreground">
                  {swap.product}. {swap.confirmed.length || 'Nothing'} confirmed, {swap.notProven.length} not proven.
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Button asChild size="lg" variant="outline" className="mt-10">
        <Link href="/swaps">See them by what they replace</Link>
      </Button>
    </div>
  )
}

export default async function BrandsPage({ searchParams }: BrandsPageProps) {
  const query = await searchParams
  const { brands, total, page, totalPages } = await getBrands(query)
  const isFiltered = Boolean(query.certification || query.value)

  if (total === 0 && !isFiltered) return <CheckedBrands />

  const pageHref = (target: number) => {
    const params = new URLSearchParams()
    if (query.certification) params.set('certification', query.certification)
    if (query.value) params.set('value', query.value)
    if (query.pageSize) params.set('pageSize', query.pageSize)
    params.set('page', String(target))
    return `/brands?${params.toString()}`
  }

  return (
    <div className="pb-20">
      <h1>Brands</h1>
      <p className="mb-8 mt-4 text-lg text-muted-foreground">
        {total} {total === 1 ? 'brand' : 'brands'}
        {isFiltered ? ' match.' : ', and what each one says about itself.'}
      </p>
      <BrandFilters />

      {brands.length > 0 ? (
        <BrandList brands={brands} />
      ) : (
        <div className="mt-10">
          <h2>No brand matches</h2>
          <p className="mt-3 text-lg text-muted-foreground">Clear the menus above, or read the swaps we checked.</p>
          <Button asChild className="mt-5">
            <Link href="/swaps">See the checked swaps</Link>
          </Button>
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex flex-wrap gap-2 border-t-2 border-foreground pt-5">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <Link
              key={pageNum}
              aria-current={pageNum === page ? 'page' : undefined}
              aria-label={`Page ${pageNum}`}
              href={pageHref(pageNum)}
              className={cn('size-11 rounded-md', pageNum === page ? 'cta-primary' : 'cta-secondary')}
            >
              {pageNum}
            </Link>
          ))}
        </nav>
      )}
    </div>
  )
}
