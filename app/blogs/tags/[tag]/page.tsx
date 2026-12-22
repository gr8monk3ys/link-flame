import type { Metadata } from "next"
import Link from "next/link"

import { PostList } from "@/components/blogs/blog-card"
import { tagName } from "@/components/blogs/post-label"
import { ShopGuide } from "@/components/blogs/shop-guide"
import { Button } from "@/components/ui/button"
import { getAllPosts, getPostsByTag } from "@/lib/blog"
import { PageProps } from "@/types/next"

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  try {
    const posts = await getAllPosts()
    const tags = [...new Set(posts.flatMap(post => post.tags))]
    return tags.map(tag => ({
      tag: encodeURIComponent(tag)
    }))
  } catch {
    return []
  }
}

export async function generateMetadata({
  params
}: PageProps<{ tag: string }>): Promise<Metadata> {
  const { tag } = await params
  const decodedTag = decodeURIComponent(tag)

  return {
    title: `Articles tagged ${tagName(decodedTag)}`,
    description: `Browse articles tagged with ${tagName(decodedTag)}`
  }
}

export default async function TagPage({ params }: PageProps<{ tag: string }>) {
  const { tag } = await params
  const decodedTag = decodeURIComponent(tag)
  const posts = await getPostsByTag(decodedTag)

  return (
    <>
      <header className="border-b-2 border-foreground pb-8 pt-2 lg:pt-6">
        <Link href="/blogs" className="link tap font-bold">
          Blog
        </Link>
        <h1 className="mt-2">Tagged &ldquo;{tagName(decodedTag)}&rdquo;</h1>
        <p className="mt-4! text-lg text-muted-foreground">
          {posts.length} {posts.length === 1 ? "article" : "articles"}
        </p>
      </header>

      {posts.length > 0 ? (
        <div className="pb-10">
          <PostList posts={posts} as="h2" />
        </div>
      ) : (
        <div className="py-12">
          <p className="text-lg">No article carries this tag.</p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/blogs">See all articles</Link>
          </Button>
        </div>
      )}

      <ShopGuide about={decodedTag} />
    </>
  )
}
