import type { ReactNode } from 'react'
import Link from 'next/link'

import { PostArt } from '@/components/blogs/post-art'
import { postLabel } from '@/components/blogs/post-label'
import { SWAP_LABELS, swapCategoryId } from '@/components/matchbox/labels'
import { SmallLabel } from '@/components/matchbox/Matchbox'
import { ProductThumb } from '@/components/matchbox/ProductThumb'
import { GUIDES } from '@/config/guides'
import { SWAPS } from '@/config/swaps'
import { forSaleWhere } from '@/lib/fulfillment'
import { prisma } from '@/lib/prisma'
import { swapsByCategory } from '@/lib/swaps'
import { formatDate, formatPrice } from '@/lib/utils'

interface SearchResultsProps {
  query: string
}

/** Results of one kind: the kind and how many on the left, the rows on the right. */
function Group({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-4 border-b-2 border-foreground py-10 last:border-b-0 lg:grid-cols-[1fr_2.6fr] lg:gap-16 lg:py-14"
    >
      <div>
        <h2 id={id}>{title}</h2>
        <p className="mt-1! text-muted-foreground">{note}</p>
      </div>
      <ul className="divide-y divide-border">{children}</ul>
    </section>
  )
}

function Row({
  href,
  art,
  title,
  line,
  aside,
}: {
  href: string
  art: ReactNode
  title: string
  line?: string | null
  aside: ReactNode
}) {
  return (
    <li>
      <Link
        href={href}
        className="group grid grid-cols-[4.5rem_1fr] items-center gap-x-5 py-4 sm:grid-cols-[6rem_1fr_auto] sm:gap-x-6"
      >
        {art}
        <span className="min-w-0">
          <h3 className="font-body text-xl font-bold leading-snug underline-offset-4 group-hover:underline">
            {title}
          </h3>
          {line ? <span className="line-clamp-2 text-muted-foreground">{line}</span> : null}
        </span>
        <span className="col-start-2 font-bold sm:col-start-3 sm:text-right">{aside}</span>
      </Link>
    </li>
  )
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export async function SearchResults({ query }: SearchResultsProps) {
  // Postgres compares case, so the filter has to say not to.
  const matches = { contains: query, mode: 'insensitive' } as const

  // Fetch all results in parallel
  const [products, categories, blogPosts] = await Promise.all([
    // Search products
    prisma.product.findMany({
      where: {
        ...forSaleWhere(),
        OR: [{ title: matches }, { description: matches }, { category: matches }],
      },
      select: {
        id: true,
        title: true,
        subtitle: true,
        price: true,
        salePrice: true,
        image: true,
        category: true,
      },
      take: 20,
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    }),

    // Search categories (distinct categories from products)
    prisma.product.groupBy({
      by: ['category'],
      where: {
        ...forSaleWhere(),
        category: matches,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 10,
    }),

    // Search blog posts
    prisma.blogPost.findMany({
      where: {
        OR: [{ title: matches }, { description: matches }],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        coverImage: true,
        publishedAt: true,
        category: {
          select: {
            name: true,
          },
        },
      },
      take: 10,
      orderBy: [{ featured: 'desc' }, { publishedAt: 'desc' }],
    }),
  ])

  const term = query.toLowerCase()
  const swaps = SWAPS.filter((swap) =>
    `${swap.brand} ${swap.product} ${swap.category} ${swap.replaces}`.toLowerCase().includes(term)
  )

  const guides = GUIDES.filter((guide) =>
    `${guide.title} ${guide.subtitle} ${guide.inside.join(' ')} guide`.toLowerCase().includes(term)
  )

  if (guides.length + products.length + categories.length + blogPosts.length + swaps.length === 0) {
    return (
      <div role="status" className="grid items-start gap-6 py-10 sm:grid-cols-[10rem_1fr] sm:gap-12 lg:py-14">
        <SmallLabel art="burnt" tone="red" className="w-28 sm:w-full" />
        <div>
          <h2>Nothing matches that</h2>
          <p className="mt-3! max-w-[50ch] text-lg">
            Check the spelling, or try one plain word for the thing you use. These all find
            something:
          </p>
          <Suggestions />
        </div>
      </div>
    )
  }

  return (
    <div>
      {guides.length > 0 && (
        <Group id="results-guides" title="Free guides" note={plural(guides.length, 'PDF', 'PDFs')}>
          {guides.map((guide) => (
            <Row
              key={guide.slug}
              href={`/guides#${guide.slug}`}
              art={<ProductThumb title={guide.title} className="w-full" />}
              title={guide.title}
              line={guide.subtitle}
              aside="Free"
            />
          ))}
        </Group>
      )}

      {products.length > 0 && (
        <Group id="results-products" title="In the shop" note={plural(products.length, 'item', 'items')}>
          {products.map((product) => {
            const price = Number(product.price)
            const salePrice = product.salePrice === null ? null : Number(product.salePrice)
            const onSale = salePrice !== null && salePrice < price
            return (
              <Row
                key={product.id}
                href={`/products/${product.id}`}
                art={<ProductThumb title={product.title} image={product.image} className="w-full" />}
                title={product.title}
                line={product.subtitle ?? product.category}
                aside={
                  onSale ? (
                    <>
                      <span className="sr-only">Sale price </span>
                      {formatPrice(salePrice)}{' '}
                      <span className="sr-only">instead of </span>
                      <s className="font-normal text-muted-foreground">{formatPrice(price)}</s>
                    </>
                  ) : (
                    formatPrice(price)
                  )
                }
              />
            )
          })}
        </Group>
      )}

      {swaps.length > 0 && (
        <Group
          id="results-swaps"
          title="Checked swaps"
          note={`${plural(swaps.length, 'product', 'products')} from other brands`}
        >
          {swaps.map((swap) => (
            <Row
              key={swap.slug}
              href={`/swaps/${swap.slug}`}
              art={<SmallLabel {...SWAP_LABELS[swap.category]} className="w-full" />}
              title={`${swap.brand} ${swap.product}`}
              line={`Instead of ${swap.replaces.charAt(0).toLowerCase()}${swap.replaces.slice(1)}`}
              aside={swap.price}
            />
          ))}
        </Group>
      )}

      {blogPosts.length > 0 && (
        <Group id="results-posts" title="On the blog" note={plural(blogPosts.length, 'article', 'articles')}>
          {blogPosts.map((post) => (
            <Row
              key={post.id}
              href={`/blogs/${post.slug}`}
              art={
                <PostArt
                  src={post.coverImage}
                  label={postLabel({ title: post.title, category: post.category?.name })}
                  sizes="96px"
                />
              }
              title={post.title}
              line={post.description}
              aside={
                <time dateTime={post.publishedAt.toISOString()} className="meta">
                  {formatDate(post.publishedAt, 'medium')}
                </time>
              }
            />
          ))}
        </Group>
      )}

      {categories.length > 0 && (
        <Group
          id="results-categories"
          title="Shop categories"
          note={plural(categories.length, 'category', 'categories')}
        >
          {categories.map((cat) => (
            <li key={cat.category}>
              <Link
                href={`/collections?category=${encodeURIComponent(cat.category)}`}
                className="group flex min-h-12 items-center justify-between gap-4 py-2"
              >
                <span className="text-xl font-bold underline-offset-4 group-hover:underline">
                  {cat.category}
                </span>
                <span className="text-muted-foreground">{plural(cat._count.id, 'item', 'items')}</span>
              </Link>
            </li>
          ))}
        </Group>
      )}
    </div>
  )
}

/** Words that find something today: they are in the checked swaps, which are in the repo. */
const WORDS = ['Coffee', 'Shampoo', 'Laundry', 'Water bottle', 'Paper towels', 'Razor']

function Suggestions() {
  return (
    <ul className="mt-4 flex flex-wrap gap-3">
      {WORDS.map((word) => (
        <li key={word}>
          <Link
            href={`/search?q=${encodeURIComponent(word.toLowerCase())}`}
            className="cta-secondary h-11 rounded-md px-4"
          >
            {word}
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Before anyone has typed: words to try, and the shelves to walk along instead. */
export function SearchLanding() {
  return (
    <div className="grid gap-12 py-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20 lg:py-14">
      <section aria-labelledby="try-heading">
        <h2 id="try-heading">Try one of these</h2>
        <Suggestions />
      </section>
      <section aria-labelledby="shelves-heading">
        <h2 id="shelves-heading">Or look by what you throw away</h2>
        <ul className="mt-4 grid gap-x-10 sm:grid-cols-2">
          {swapsByCategory().map(({ category }) => (
            <li key={category} className="border-b border-border">
              <Link
                href={`/swaps#${swapCategoryId(category)}`}
                className="group grid grid-cols-[3.75rem_1fr] items-center gap-4 py-3"
              >
                <SmallLabel {...SWAP_LABELS[category]} />
                <span className="text-lg font-bold underline-offset-4 group-hover:underline">
                  {category}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
