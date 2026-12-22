import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { BrandMark } from '@/components/brands/BrandMark'
import { BrandProducts, type BrandProduct } from '@/components/brands/BrandProducts'
import { Button } from '@/components/ui/button'
import { BRAND_CERTIFICATIONS, BRAND_VALUES } from '@/lib/brands/constants'
import { forSaleWhere } from '@/lib/fulfillment'
import Image from 'next/image'
import Link from 'next/link'
import { cache } from 'react'

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

interface BrandPageProps {
  params: Promise<{ slug: string }>
}

const getBrand = cache(async (slug: string) => {
  const brand = await prisma.brand.findUnique({
    where: {
      slug,
      isActive: true,
    },
    include: {
      products: {
        where: forSaleWhere(),
        select: {
          id: true,
          title: true,
          description: true,
          price: true,
          salePrice: true,
          image: true,
          category: true,
          inventory: true,
          featured: true,
          isPlasticFree: true,
          isVegan: true,
          isCrueltyFree: true,
          isOrganicCertified: true,
          reviews: {
            select: {
              rating: true,
            },
          },
        },
        orderBy: [
          { featured: 'desc' },
          { createdAt: 'desc' },
        ],
      },
    },
  })

  if (!brand) {
    return null
  }

  // Parse JSON fields and normalize products
  const normalizedBrand = {
    ...brand,
    certifications: brand.certifications ? JSON.parse(brand.certifications) : [],
    values: brand.values ? JSON.parse(brand.values) : [],
    products: brand.products.map((product): BrandProduct => ({
      ...product,
      price: Number(product.price),
      salePrice: product.salePrice ? Number(product.salePrice) : null,
      averageRating:
        product.reviews.length > 0
          ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
          : null,
      reviewCount: product.reviews.length,
    })),
  }

  return normalizedBrand
})

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const { slug } = await params
  const brand = await getBrand(slug)

  if (!brand) {
    return {
      title: 'Brand Not Found',
    }
  }

  return {
    title: `${brand.name}`,
    alternates: { canonical: `/brands/${slug}` },
    description: brand.description || `What ${brand.name} makes, and what it says about itself.`,
    openGraph: {
      title: `${brand.name}`,
      description: brand.description || `What ${brand.name} makes, and what it says about itself.`,
      type: 'website',
      images: brand.logo ? [{ url: brand.logo, alt: brand.name }] : [],
    },
  }
}

export async function generateStaticParams() {
  try {
    const brands = await prisma.brand.findMany({
      where: { isActive: true },
      select: { slug: true },
    })

    return brands.map((brand) => ({
      slug: brand.slug,
    }))
  } catch {
    return []
  }
}

function Terms({ title, terms }: { title: string; terms: { slug: string; name: string; description: string }[] }) {
  if (terms.length === 0) return null
  return (
    <section>
      <h2>{title}</h2>
      <dl className="mt-4 divide-y divide-border border-y border-border">
        {terms.map((term) => (
          <div key={term.slug} className="py-3.5">
            <dt className="font-bold">{term.name}</dt>
            <dd className="text-muted-foreground">{term.description}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { slug } = await params
  const brand = await getBrand(slug)

  if (!brand) {
    notFound()
  }

  const certifications = BRAND_CERTIFICATIONS.filter((c) => brand.certifications.includes(c.slug))
  const values = BRAND_VALUES.filter((v) => brand.values.includes(v.slug))
  const facts = [brand.headquarters, brand.foundedYear && `founded in ${brand.foundedYear}`].filter(Boolean)
  const hasMore = brand.story || certifications.length > 0 || values.length > 0

  return (
    <div className="pb-20">
      <Link href="/brands" className="link tap mb-6 font-bold">
        All brands
      </Link>

      <header className="grid items-center gap-x-16 gap-y-8 pb-14 md:grid-cols-[minmax(0,22rem)_1fr]">
        <div className="relative aspect-[6/5] w-full max-w-56 md:max-w-none">
          {brand.logo ? (
            <Image
              src={brand.logo}
              alt={brand.name}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 224px, 352px"
              priority
            />
          ) : (
            <BrandMark name={brand.name} />
          )}
        </div>
        <div>
          <h1 translate="no">{brand.name}</h1>
          {brand.description && <p className="mt-5 max-w-xl text-xl leading-normal">{brand.description}</p>}
          {facts.length > 0 && <p className="mt-3! text-muted-foreground first-letter:uppercase">{facts.join(', ')}</p>}
          {brand.website && (
            <Button asChild variant="outline" size="lg" className="mt-7">
              <a href={brand.website} target="_blank" rel="noopener noreferrer">
                Visit their site
              </a>
            </Button>
          )}
        </div>
      </header>

      {hasMore && (
        <div className="grid gap-x-16 gap-y-12 border-t-2 border-foreground py-12 lg:grid-cols-[1.5fr_1fr]">
          <section>
            {brand.story && (
              <>
                <h2>About the brand</h2>
                <div className="mt-4 max-w-prose text-lg">
                  {brand.story.split('\n\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </>
            )}
          </section>
          <div className="space-y-10">
            <Terms title="Certifications they list" terms={certifications} />
            <Terms title="What they say they are" terms={values} />
          </div>
        </div>
      )}

      <BrandProducts products={brand.products} brandName={brand.name} />
    </div>
  )
}
