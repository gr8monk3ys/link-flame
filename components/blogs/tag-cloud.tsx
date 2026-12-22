import Link from "next/link"

import { tagHref, tagName } from "@/components/blogs/post-label"
import { getAllPosts } from "@/lib/blog"
import { slugify } from "@/lib/utils"

const count = (values: string[]) => {
  const counts = new Map<string, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts].sort(([, a], [, b]) => b - a)
}

/** The way on from any blog page: every category and tag that has an article. */
export async function TagCloud() {
  const posts = await getAllPosts()
  const categories = count(posts.flatMap((post) => (post.category ? [post.category] : [])))
  const tags = count(posts.flatMap((post) => post.tags.map((tag) => tag.toLowerCase())).filter(Boolean))

  if (categories.length === 0) return null

  return (
    <nav aria-labelledby="blog-topics-heading" className="py-12 lg:py-16">
      <h2 id="blog-topics-heading">Find an article by subject</h2>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <ul className="divide-y divide-border">
          {categories.map(([category, total]) => (
            <li key={category}>
              <Link
                href={`/blogs/categories/${slugify(category)}`}
                className="group flex min-h-11 items-center justify-between gap-4 py-2"
              >
                <span className="text-xl font-bold underline-offset-4 group-hover:underline">
                  {category}
                </span>
                <span className="meta">
                  {total} {total === 1 ? "article" : "articles"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {tags.length > 0 ? (
          <div>
            <h3>Tags</h3>
            <ul className="mt-2 flex flex-wrap gap-x-6 sm:gap-y-1.5">
              {tags.map(([tag]) => (
                <li key={tag}>
                  <Link href={tagHref(tag)} className="link tap">
                    {tagName(tag)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </nav>
  )
}
