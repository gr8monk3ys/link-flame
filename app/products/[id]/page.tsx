import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { prisma } from '@/lib/prisma';
import ProductDetails from '@/components/products/ProductDetails';
import { getBaseUrl } from '@/lib/url';
import { isForSale } from '@/lib/fulfillment';

// Cache the product fetch to avoid duplicate queries
const getProduct = cache(async (id: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      reviews: {
        select: { rating: true },
      },
      variants: {
        orderBy: [
          { isDefault: 'desc' },
          { sortOrder: 'asc' },
        ],
      },
      values: {
        include: {
          value: {
            select: {
              id: true,
              name: true,
              slug: true,
              iconName: true,
            },
          },
        },
      },
      certifications: {
        include: {
          certification: true,
        },
      },
    },
  });
  // Off-sale products (see PRINT_ON_DEMAND_OPEN) 404 like a missing one.
  return product && isForSale(product.fulfillment) ? product : null;
});

// Generate metadata for SEO
export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return {
      title: 'Product Not Found',
      description: 'The product you are looking for could not be found.',
    };
  }

  return {
    title: `${product.title}`,
    description: product.description || `Shop ${product.title} - from Link Flame.`,
    alternates: { canonical: `/products/${product.id}` },
    openGraph: {
      title: product.title,
      description: product.description || `Shop ${product.title} - from Link Flame.`,
      images: product.image ? [{ url: product.image }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.title,
      description: product.description || `Shop ${product.title} - from Link Flame.`,
      images: product.image ? [product.image] : [],
    },
  };
}

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  // Calculate average rating server-side
  const averageRating = product.reviews.length
    ? product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length
    : null;

  // Transform the data to match the expected format
  // The client component only needs the review count, not every review row
  // (react-best-practices 3.6: minimise what crosses the RSC boundary).
  const { reviews, ...productWithoutReviews } = product
  const transformedProduct = {
    ...productWithoutReviews,
    reviewCount: reviews.length,
    price: Number(product.price),
    salePrice: product.salePrice ? Number(product.salePrice) : null,
    variants: product.variants.map(v => ({ ...v, price: v.price ? Number(v.price) : null, salePrice: v.salePrice ? Number(v.salePrice) : null })),
    // Flatten values for easier consumption
    values: product.values?.map((pva) => pva.value) || [],
    // Transform certifications
    certifications: product.certifications?.map((pc) => ({
      certification: pc.certification,
    })) || [],
  };

  // Build JSON-LD structured data for Google Shopping rich snippets
  // Safe: all values come from our database, not user input
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description || `Shop ${product.title} - from Link Flame.`,
    image: product.image || undefined,
    brand: {
      '@type': 'Brand',
      name: 'Link Flame',
    },
    offers: {
      '@type': 'Offer',
      url: `${getBaseUrl()}/products/${product.id}`,
      priceCurrency: 'USD',
      price: product.salePrice ? Number(product.salePrice) : Number(product.price),
      availability: product.inventory > 0
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'Link Flame',
      },
    },
    ...(averageRating !== null && product.reviews.length > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: averageRating.toFixed(1),
            reviewCount: product.reviews.length,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetails product={transformedProduct} averageRating={averageRating} />
    </>
  );
}
