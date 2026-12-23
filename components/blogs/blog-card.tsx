import Link from "next/link"

import { PostArt } from "@/components/blogs/post-art"
import { postLabel } from "@/components/blogs/post-label"
import type { BlogPost } from "@/lib/blog"
import { cn, formatDate, slugify } from "@/lib/utils"

interface BlogCardProps {
  post: BlogPost
  /** The heading level that fits the list around it. */
  as?: "h2" | "h3"
  /** The one article a page opens with. */
  lead?: boolean
}

/** One article in a list: its picture, its title, one line and the date. */
export function BlogCard({ post, as: Heading = "h3", lead = false }: BlogCardProps) {
  const { slug, title, description, coverImage, publishedAt, category, readingTime } = post

  return (
    <div
      data-testid="blog-card"
      className={cn(
        "group relative grid",
        lead
          ? "items-center gap-6 sm:grid-cols-[1fr_1.15fr] sm:gap-10 lg:gap-16"
          : "grid-cols-[5.5rem_1fr] gap-5 py-7 sm:grid-cols-[10rem_1fr] sm:gap-10"
      )}
    >
      <PostArt
        src={coverImage}
        label={postLabel(post)}
        sizes={lead ? "(min-width: 640px) 45vw, 100vw" : "160px"}
        priority={lead}
        className="w-full self-start"
      />
      <div>
        <Heading className={lead ? "text-page-title" : "text-[1.75rem] sm:text-4xl"}>
          {/* The link covers the row, so the picture is part of the target. */}
          <Link
            href={`/blogs/${slug}`}
            data-testid="blog-post-link"
            className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
          >
            {title}
          </Link>
        </Heading>
        <p className={cn("max-w-[60ch]", lead ? "mt-4! text-lg" : "mt-2!")}>{description}</p>
        <div className="meta mt-2 flex flex-wrap items-center gap-x-5">
          <time dateTime={new Date(publishedAt).toISOString()}>
            {formatDate(publishedAt, "long")}
          </time>
          {readingTime ? <span>{readingTime}</span> : null}
          {category ? (
            <Link
              href={`/blogs/categories/${slugify(category)}`}
              className="quiet-link tap relative font-bold text-foreground"
            >
              {category}
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/** Articles in the order given, split by rules. */
export function PostList({ posts, as }: { posts: BlogPost[]; as?: "h2" | "h3" }) {
  return (
    <ul className="divide-y divide-border">
      {posts.map((post) => (
        <li key={post.slug}>
          <BlogCard post={post} as={as} />
        </li>
      ))}
    </ul>
  )
}
