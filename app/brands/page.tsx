import { Metadata } from 'next'
import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import { BrandGrid } from '@/components/brands/BrandGrid'
import { BrandFilters } from '@/components/brands/BrandFilters'
import { Building2 } from 'lucide-react'

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  alternates: { canonical: "/brands" },
  title: 'Brand Directory',
  description: 'Discover our curated collection of eco-friendly and sustainable partner brands. Shop with purpose and support businesses that share your values.',
  openGraph: {
    title: 'Brand Directory',
    description: 'Discover our curated collection of eco-friendly and sustainable partner brands.',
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
  const page = parseInt(searchParams.page || '1')
  const pageSize = parseInt(searchParams.pageSize || '12')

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
            products: true,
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

function BrandsLoading() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-xl border bg-card"
        >
          <div className="aspect-square bg-muted" />
          <div className="space-y-3 p-4">
            <div className="h-5 w-3/4 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-4 w-2/3 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  )
}

async function BrandsContent({
  searchParams,
}: {
  searchParams: {
    certification?: string
    value?: string
    page?: string
    pageSize?: string
  }
}) {
  const { brands, total, page, totalPages } = await getBrands(searchParams)

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-muted-foreground">
          Showing {brands.length} of {total} brands
        </p>
      </div>

      <BrandGrid brands={brands} variant="default" columns={4} />

      {/* Pagination */}
      {totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-8 flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <a
              key={pageNum}
              aria-current={pageNum === page ? 'page' : undefined}
              href={`/brands?${new URLSearchParams({
                ...searchParams,
                page: pageNum.toString(),
              }).toString()}`}
              className={`rounded-lg border px-4 py-2 ${
                pageNum === page
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card hover:bg-muted'
              }`}
            >
              {pageNum}
            </a>
          ))}
        </nav>
      )}
    </>
  )
}

export default async function BrandsPage({ searchParams }: BrandsPageProps) {
  const resolvedSearchParams = await searchParams

  return (
    <div className="min-h-screen bg-muted/50">
      {/* Hero Section */}
      <section className="bg-linear-to-br from-green-50 via-white to-emerald-50 py-12 dark:from-green-950/40 dark:via-background dark:to-emerald-950/40 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <Building2 className="size-8 text-green-700 dark:text-green-400" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Brand Directory
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Discover our curated collection of eco-friendly and sustainable partner brands.
            Shop with purpose and support businesses that share your values.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Filters Sidebar */}
          <div className="hidden lg:block">
            <div className="sticky top-36">
              <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-muted" />}>
                <BrandFilters />
              </Suspense>
            </div>
          </div>

          {/* Brand Grid */}
          <div className="lg:col-span-3">
            {/* Mobile Filters */}
            <div className="mb-6 lg:hidden">
              <details className="rounded-lg border bg-card p-4">
                <summary className="cursor-pointer font-medium">
                  Filters
                </summary>
                <div className="mt-4">
                  <Suspense fallback={<div className="h-48 animate-pulse rounded-lg bg-muted" />}>
                    <BrandFilters />
                  </Suspense>
                </div>
              </details>
            </div>

            <Suspense fallback={<BrandsLoading />}>
              <BrandsContent searchParams={resolvedSearchParams} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}
