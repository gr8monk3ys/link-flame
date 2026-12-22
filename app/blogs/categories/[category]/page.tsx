import type { Metadata } from "next"
import Link from "next/link"

import { PostList } from "@/components/blogs/blog-card"
import { categoryLabel } from "@/components/blogs/post-label"
import { ShopGuide } from "@/components/blogs/shop-guide"
import { LabelArt } from "@/components/matchbox/LabelArt"
import { TONE_CLASS } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"
import { getAllPosts, getPostsByCategory } from "@/lib/blog"
import { cn, slugify } from "@/lib/utils"
import { PageProps } from "@/types/next"

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  try {
    const posts = await getAllPosts()
    const categories = [...new Set(posts.map(post => post.category).filter((cat): cat is string => cat !== undefined))]
    return categories.map(category => ({
      // Must match the form the links use, or the prerendered params and the
      // hrefs disagree.
      category: slugify(category)
    }))
  } catch {
    return []
  }
}

/** The category as it is written, from the slug in the address. */
async function categoryName(param: string) {
  const slug = slugify(decodeURIComponent(param))
  const posts = await getAllPosts()
  const name = posts.find((post) => post.category && slugify(post.category) === slug)?.category
  const words = slug.replaceAll("-", " ")
  return name ?? words.charAt(0).toUpperCase() + words.slice(1)
}

export async function generateMetadata({
  params
}: PageProps<{ category: string }>): Promise<Metadata> {
  const { category } = await params
  const name = await categoryName(category)

  return {
    title: `${name} Category`,
    description: `Browse articles in the ${name} category`
  }
}

export default async function CategoryPage({ params }: PageProps<{ category: string }>) {
  const { category } = await params
  const [name, posts] = await Promise.all([
    categoryName(category),
    getPostsByCategory(decodeURIComponent(category)),
  ])
  const label = categoryLabel(name)

  return (
    <>
      <section className={cn("bleed -mt-8", TONE_CLASS[label.tone])}>
        <div className="grid grid-cols-[1fr_6.5rem] items-center gap-6 py-10 sm:grid-cols-[1fr_16rem] lg:py-12">
          <div>
            <Link href="/blogs" className="link tap font-bold">
              Blog
            </Link>
            <h1 className="mt-2">{name}</h1>
            <p className="mt-4! text-lg">
              {posts.length} {posts.length === 1 ? "article" : "articles"}
            </p>
          </div>
          <LabelArt name={label.art} className="w-full" />
        </div>
      </section>

      {posts.length > 0 ? (
        <div className="py-6 lg:py-10">
          <PostList posts={posts} as="h2" />
        </div>
      ) : (
        <div className="py-12">
          <p className="text-lg">We have not published anything in this category yet.</p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/blogs">See all articles</Link>
          </Button>
        </div>
      )}

      {/* Not the opening band's colour twice on one page. */}
      <ShopGuide about={name} tone={label.tone === "teal" ? "red" : undefined} />
    </>
  )
}
