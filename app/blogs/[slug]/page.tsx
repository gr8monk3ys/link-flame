import { Metadata } from 'next'
import Link from 'next/link'
import { PageProps } from '@/types/next'
import { getAllPosts, getPost } from '@/lib/blog'
import { notFound } from 'next/navigation'
import { renderPostBody } from '@/lib/markdown'
import { getBaseUrl } from '@/lib/url'
import { slugify, formatDate } from "@/lib/utils"
import { PostList } from '@/components/blogs/blog-card'
import { PostArt } from '@/components/blogs/post-art'
import { postLabel, tagHref, tagName } from '@/components/blogs/post-label'
import { ShopGuide } from '@/components/blogs/shop-guide'

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  try {
    const posts = await getAllPosts()
    return posts.map(post => ({
      slug: post.slug
    }))
  } catch {
    return []
  }
}

export async function generateMetadata({
  params
}: PageProps<{ slug: string }>): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    return {}
  }

  const siteUrl = getBaseUrl()
  const postUrl = `${siteUrl}/blogs/${post.slug}`
  const imageUrl = post.coverImage?.startsWith('http')
    ? post.coverImage
    : `${siteUrl}${post.coverImage || '/images/blogs/default-hero.jpg'}`

  return {
    title: post.title,
    description: post.description || post.title,
    keywords: post.tags,
    authors: [{ name: post.author.name }],
    creator: post.author.name,
    publisher: 'Link Flame',
    alternates: {
      canonical: postUrl,
    },
    openGraph: {
      type: 'article',
      url: postUrl,
      title: post.title,
      description: post.description || post.title,
      siteName: 'Link Flame',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
      publishedTime: post.publishedAt instanceof Date ? post.publishedAt.toISOString() : post.publishedAt,
      modifiedTime: post.updatedAt instanceof Date ? post.updatedAt.toISOString() : post.updatedAt,
      authors: [post.author.name],
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description || post.title,
      images: [imageUrl],
      creator: '@linkflame',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  }
}

/** The typography plugin, in this site's inks and lettering. */
const PROSE = [
  'prose prose-lg max-w-none',
  '[--tw-prose-body:hsl(var(--foreground))] [--tw-prose-headings:hsl(var(--foreground))]',
  '[--tw-prose-bold:hsl(var(--foreground))] [--tw-prose-links:hsl(var(--foreground))]',
  '[--tw-prose-bullets:hsl(var(--primary))] [--tw-prose-counters:hsl(var(--foreground))]',
  '[--tw-prose-quotes:hsl(var(--foreground))] [--tw-prose-quote-borders:hsl(var(--primary))]',
  '[--tw-prose-code:hsl(var(--foreground))] [--tw-prose-hr:hsl(var(--border))]',
  'prose-headings:font-black prose-h2:mb-3 prose-h2:mt-12 prose-h2:text-4xl prose-h2:leading-none',
  'prose-h3:mb-2 prose-h3:mt-9 prose-h3:text-[1.75rem] prose-h3:leading-none',
  'prose-a:decoration-primary prose-a:decoration-2 prose-a:underline-offset-4',
  'prose-img:rounded-md [&>:first-child]:mt-0',
].join(' ')

interface OutsideLink {
  url: string
  host: string
  words: string
}

const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')
    .trim()

/**
 * Every other site an article links to, once each, in reading order. The
 * articles cite their figures with links in the text; this puts the same
 * sources in one place a reader can check.
 */
function outsideLinks(html: string, ownHost: string): OutsideLink[] {
  const links = new Map<string, OutsideLink>()
  for (const [, href = '', words = ''] of html.matchAll(/<a[^>]*\shref="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const url = plainText(href)
    if (!URL.canParse(url) || links.has(url)) continue
    const host = new URL(url).host.replace(/^www\./, '')
    if (host !== ownHost) links.set(url, { url, host, words: plainText(words) })
  }
  return [...links.values()]
}

export default async function BlogPost({ params }: PageProps<{ slug: string }>) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    notFound()
  }

  const publishedAt = typeof post.publishedAt === 'string'
    ? post.publishedAt
    : post.publishedAt.toISOString()

  const updatedAt = post.updatedAt
    ? typeof post.updatedAt === 'string'
      ? post.updatedAt
      : post.updatedAt.toISOString()
    : publishedAt

  // Posts are authored in Markdown (see the admin editor); renderPostBody
  // converts, demotes headings below the page h1, and sanitizes
  const sanitizedContent = renderPostBody(post.content || '')

  // Same category first, then the newest of the rest
  const others = (await getAllPosts()).filter((other) => other.slug !== post.slug)
  const readNext = [
    ...others.filter((other) => other.category === post.category),
    ...others.filter((other) => other.category !== post.category),
  ].slice(0, 3)

  // Build JSON-LD structured data
  const siteUrl = getBaseUrl()
  const postUrl = `${siteUrl}/blogs/${post.slug}`
  const imageUrl = post.coverImage?.startsWith('http')
    ? post.coverImage
    : `${siteUrl}${post.coverImage || '/images/blogs/default-hero.jpg'}`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: imageUrl,
    datePublished: publishedAt,
    dateModified: updatedAt,
    author: {
      '@type': 'Person',
      name: post.author.name,
      image: post.author.image,
      jobTitle: post.author.role,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Link Flame',
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/android-chrome-512x512.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
    },
    keywords: post.tags.join(', '),
    articleSection: post.category,
    wordCount: post.content?.split(/\s+/).length || 0,
    timeRequired: post.readingTime,
  }

  // An article that already ends in its own source list does not get a second one.
  const sources = />\s*(sources|references)\s*<\/h/i.test(sanitizedContent)
    ? []
    : outsideLinks(sanitizedContent, new URL(siteUrl).host)

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${siteUrl}/blogs`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.category,
        item: `${siteUrl}/blogs/categories/${post.category ? slugify(post.category) : ''}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: post.title,
        item: postUrl,
      },
    ],
  }

  return (
    <>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <article>
        <header className="grid items-start gap-8 pb-10 pt-2 md:grid-cols-[1.6fr_1fr] lg:gap-16 lg:pt-6">
          <div>
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-3 font-bold">
                <li>
                  <Link href="/blogs" className="link tap">Blog</Link>
                </li>
                {post.category && (
                  <li className="flex items-center gap-x-3">
                    <span aria-hidden="true">/</span>
                    <Link href={`/blogs/categories/${slugify(post.category)}`} className="link tap">
                      {post.category}
                    </Link>
                  </li>
                )}
              </ol>
            </nav>
            <h1 className="mt-4">{post.title}</h1>
            {post.description && (
              <p className="mt-5! max-w-[50ch] text-xl text-muted-foreground">{post.description}</p>
            )}
          </div>
          <PostArt
            src={post.coverImage}
            label={postLabel(post)}
            priority
            sizes="(min-width: 768px) 38vw, 100vw"
            className="w-full"
          />
        </header>

        <div className="grid gap-8 border-t-2 border-foreground py-8 lg:grid-cols-[14rem_1fr] lg:gap-16 lg:py-12">
          <dl className="flex flex-wrap gap-x-8 gap-y-3 self-start lg:sticky lg:top-28 lg:flex-col lg:gap-y-5">
            <div>
              <dt className="meta">Written by</dt>
              <dd className="font-bold" data-testid="author">{post.author.name}</dd>
            </div>
            <div>
              <dt className="meta">Published</dt>
              <dd className="font-bold">
                <time dateTime={publishedAt}>{formatDate(publishedAt, 'long')}</time>
              </dd>
            </div>
            {updatedAt !== publishedAt && (
              <div>
                <dt className="meta">Last updated</dt>
                <dd className="font-bold">
                  <time dateTime={updatedAt}>{formatDate(updatedAt, 'long')}</time>
                </dd>
              </div>
            )}
            {post.readingTime && (
              <div>
                <dt className="meta">Reading time</dt>
                <dd className="font-bold">{post.readingTime}</dd>
              </div>
            )}
            {post.tags.length > 0 && (
              <div>
                <dt className="meta">Tags</dt>
                <dd className="flex flex-wrap gap-x-4 lg:flex-col">
                  {post.tags.map((tag) => (
                    <Link key={tag} href={tagHref(tag)} className="link tap font-bold">
                      {tagName(tag)}
                    </Link>
                  ))}
                </dd>
              </div>
            )}
          </dl>

          <div className="min-w-0 max-w-[65ch]">
            <div
              className={PROSE}
              dangerouslySetInnerHTML={{ __html: sanitizedContent }}
            />

            {sources.length > 0 && (
              <section aria-labelledby="sources-heading" className="mt-14 border-t-2 border-foreground pt-6">
                <h2 id="sources-heading">Sources</h2>
                <ul className="mt-4 divide-y divide-border">
                  {sources.map((source) => (
                    <li key={source.url} className="py-3">
                      <a href={source.url} className="link tap font-bold">{source.host}</a>
                      <p className="mt-0! text-muted-foreground">
                        Linked from &ldquo;{source.words}&rdquo;
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </article>

      <ShopGuide about={`${post.title} ${post.tags.join(' ')}`} />

      {readNext.length > 0 && (
        <section aria-labelledby="read-next-heading" className="pt-12 lg:pt-16">
          <h2 id="read-next-heading">Read next</h2>
          <PostList posts={readNext} />
        </section>
      )}
    </>
  )
}
