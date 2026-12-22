import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'
import { getBaseUrl } from '@/lib/url'
import { GUIDES } from '@/config/guides'
import { PICKS_READ_ON } from '@/config/picks'
import { SWAPS } from '@/config/swaps'
import { forSaleWhere } from "@/lib/fulfillment";
import { shopifyRedirect, shopifyStoreUrl } from "@/lib/shopify";

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl()

  // Static routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/free-guide`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/swaps`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...GUIDES.map(({ slug }) => ({
      url: `${baseUrl}/guides/${slug}`,
      lastModified: new Date(PICKS_READ_ON),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/about-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/sustainability`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/impact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/guides-and-tips`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guides-and-tips/green-home`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/guides-and-tips/fashion-beauty`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/guides-and-tips/zero-waste`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/guides-and-tips/clean-transport`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/guides-and-tips/sustainable-travel`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/community/join`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/write-for-us`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ]

  // Blog posts and products are independent queries: run them together
  // (react-best-practices 1.5). allSettled keeps each one's failure isolated,
  // as the separate try/catch blocks did.
  const [postsResult, productsResult] = await Promise.allSettled([
    prisma.blogPost.findMany({
      select: {
        slug: true,
        publishedAt: true,
      },
      orderBy: {
        publishedAt: 'desc',
      },
    }),
    prisma.product.findMany({
      where: forSaleWhere(),
      select: {
        id: true,
        updatedAt: true,
      },
    }),
  ])

  // Dynamic blog post routes
  let blogRoutes: MetadataRoute.Sitemap = []
  if (postsResult.status === 'fulfilled') {
    blogRoutes = postsResult.value.map((post) => ({
      url: `${baseUrl}/blogs/${post.slug}`,
      lastModified: post.publishedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))
  } else {
    logger.error('Error generating blog sitemap', postsResult.reason)
  }

  // Dynamic product routes
  let productRoutes: MetadataRoute.Sitemap = []
  if (productsResult.status === 'fulfilled' && productsResult.value.length > 0) {
    // The listings redirect to /guides while nothing is for sale (lib/store-closed.ts).
    for (const path of ['/products', '/collections']) {
      staticRoutes.push({
        url: `${baseUrl}${path}`,
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      })
    }
    productRoutes = productsResult.value.map((product) => ({
      url: `${baseUrl}/products/${product.id}`,
      lastModified: product.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))
  } else if (productsResult.status === 'rejected') {
    logger.error('Error generating product sitemap', productsResult.reason)
  }

  // Checked swaps: one page per entry in config/swaps.ts
  const swapRoutes: MetadataRoute.Sitemap = SWAPS.map((swap) => ({
    url: `${baseUrl}/swaps/${swap.slug}`,
    lastModified: new Date(swap.checkedOn),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  const store = shopifyStoreUrl()
  return [...staticRoutes, ...swapRoutes, ...blogRoutes, ...productRoutes].filter(
    (route) => !shopifyRedirect(new URL(route.url).pathname, store),
  )
}
