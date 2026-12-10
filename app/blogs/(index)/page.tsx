import Link from "next/link"
import type { Metadata } from "next"
import { getAllPosts, getFeaturedPosts } from "@/lib/blog"
import { slugify } from "@/lib/utils"
import { BlogCard } from "@/components/blogs/blog-card"
import { BlogSearch } from "@/components/blogs/blog-search"

export const metadata: Metadata = {
  title: "Eco-Living Blog",
  description:
    "Sustainable living tips, product reviews and advice for making eco-conscious choices at home.",
  alternates: { canonical: "/blogs" },
}

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

export default async function BlogsPage() {
  const [featuredPosts, allPosts] = await Promise.all([
    getFeaturedPosts(),
    getAllPosts()
  ])

  // Get unique categories
  const categories = Array.from(new Set(allPosts.map(post => post.category).filter((cat): cat is string => cat !== undefined)))

  // Get unique tags
  const allTags = allPosts.flatMap(post => post.tags || [])
  const tags = Array.from(new Set(allTags)).sort()

  return (
    <div className="container py-10">
      <div className="flex max-w-[980px] flex-col items-start gap-2">
        <h1 className="font-serif text-3xl font-semibold leading-tight tracking-normal md:text-4xl md:leading-10">
          Eco-Living Blog
        </h1>
        <p className="max-w-[700px] text-lg text-muted-foreground">
          Discover sustainable living tips, product reviews, and expert advice to help
          you make eco-conscious choices.
        </p>
      </div>

      {/* Search Section */}
      <div className="my-8">
        <BlogSearch categories={categories} tags={tags} />
      </div>

      {/* Featured Posts */}
      {featuredPosts.length > 0 && (
        <section className="my-12">
          <h2 className="mb-6 font-serif text-2xl font-semibold">Featured Articles</h2>
          <div className="grid gap-6">
            {featuredPosts.map((post) => (
              <BlogCard key={post.slug} post={post} featured />
            ))}
          </div>
        </section>
      )}

      {/* Posts by Category */}
      {categories.map((category) => {
        if (!category) return null;
        const categoryPosts = allPosts.filter(post => post.category === category)
        return (
          <section key={category} className="my-14">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold">{category}</h2>
              <Link
                href={`/blogs/categories/${slugify(category)}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                View All {category}
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {categoryPosts.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
