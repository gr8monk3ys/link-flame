import type { Metadata } from "next"

import { BlogCard, PostList } from "@/components/blogs/blog-card"
import { BlogSearch } from "@/components/blogs/blog-search"
import { hasPhoto } from "@/components/blogs/post-label"
import { ShopGuide } from "@/components/blogs/shop-guide"
import { getAllPosts } from "@/lib/blog"

export const metadata: Metadata = {
  title: "Eco-Living Blog",
  description:
    "Articles about wasting less at home: what to change first, how to do it, and when to keep what you have.",
  alternates: { canonical: "/blogs" },
}

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

export default async function BlogsPage() {
  const posts = await getAllPosts()

  // The page opens on a featured article, one with a photograph if there is one.
  const featured = posts.filter((post) => post.featured)
  const lead = featured.find((post) => hasPhoto(post.coverImage)) ?? featured[0] ?? posts[0]
  const rest = posts.filter((post) => post !== lead)

  const categories = [...new Set(posts.flatMap((post) => (post.category ? [post.category] : [])))]
  const tags = [...new Set(posts.flatMap((post) => post.tags))].filter(Boolean).sort()

  return (
    <>
      <header className="grid items-end gap-x-16 gap-y-4 pb-8 pt-4 lg:grid-cols-[1.3fr_1fr] lg:pb-12 lg:pt-8">
        <h1>The Link Flame blog</h1>
        <p className="mt-0! max-w-[48ch] text-lg text-muted-foreground">
          Articles about wasting less at home: what to change first, how to do it, and when to
          keep what you have.
        </p>
      </header>

      {lead ? (
        <>
          <section
            aria-label="Featured article"
            data-testid="featured-posts"
            className="border-y-2 border-foreground py-8 lg:py-12"
          >
            <BlogCard post={lead} as="h2" lead />
          </section>

          <section aria-labelledby="articles-heading" className="py-12 lg:py-16">
            <h2 id="articles-heading">All the others, newest first</h2>
            <BlogSearch categories={categories} tags={tags}>
              <PostList posts={rest} />
            </BlogSearch>
          </section>
        </>
      ) : (
        <p className="py-10 text-lg">There are no articles to show right now. Please come back later.</p>
      )}

      <ShopGuide />
    </>
  )
}
