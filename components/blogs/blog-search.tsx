"use client"

import { type ReactNode, useEffect, useState } from "react"

import { PostList } from "@/components/blogs/blog-card"
import { tagName } from "@/components/blogs/post-label"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { BlogPost } from "@/lib/blog"

interface BlogSearchProps {
  categories?: string[]
  tags?: string[]
  /** The full list, shown until someone searches. */
  children?: ReactNode
}

const selectClass = "input-field h-11 w-full rounded-md px-3 text-base"

export function BlogSearch({ categories = [], tags = [], children }: BlogSearchProps) {
  const [query, setQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [selectedTag, setSelectedTag] = useState("")
  const [results, setResults] = useState<BlogPost[] | null>(null)
  const [failed, setFailed] = useState(false)

  const isFiltering = Boolean(query.trim() || selectedCategory || selectedTag)

  useEffect(() => {
    setFailed(false)
    if (!isFiltering) {
      setResults(null)
      return
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams()
        if (query.trim()) params.append("q", query.trim())
        if (selectedCategory) params.append("category", selectedCategory)
        if (selectedTag) params.append("tag", selectedTag)

        const response = await fetch(`/api/blog/search?${params.toString()}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error("Search failed")

        const data = await response.json()
        setResults(data.data || [])
      } catch (error) {
        if (controller.signal.aborted) return
        if (process.env.NODE_ENV === "development") {
          console.error("Error searching posts:", error)
        }
        setFailed(true)
      }
    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query, selectedCategory, selectedTag, isFiltering])

  const clearFilters = () => {
    setQuery("")
    setSelectedCategory("")
    setSelectedTag("")
  }

  return (
    <>
      <div className="mt-6 grid grid-cols-2 items-end gap-4 lg:grid-cols-[1.6fr_1fr_1fr_auto]">
        <div className="col-span-2 lg:col-span-1">
          <Label htmlFor="blog-query">Search articles</Label>
          <Input
            id="blog-query"
            name="query"
            autoComplete="off"
            type="search"
            className="mt-1.5"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        {categories.length > 0 ? (
          <div>
            <Label htmlFor="blog-category">Category</Label>
            <select
              id="blog-category"
              name="selectedCategory"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={`${selectClass} mt-1.5`}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        {tags.length > 0 ? (
          <div>
            <Label htmlFor="blog-tag">Tag</Label>
            <select
              id="blog-tag"
              name="selectedTag"
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className={`${selectClass} mt-1.5`}
            >
              <option value="">All tags</option>
              {tags.map((tag) => (
                <option key={tag} value={tag}>
                  {tagName(tag)}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <Button
          variant="outline"
          onClick={clearFilters}
          disabled={!isFiltering}
          className="col-span-2 max-lg:disabled:hidden lg:col-span-1"
        >
          Clear
        </Button>
      </div>

      <p role="status" className="mt-5! font-bold empty:hidden">
        {!isFiltering
          ? null
          : failed
            ? "The search did not go through. Change a word to try again."
            : results === null
              ? "Searching…"
              : results.length === 0
                ? "No results. Try one plain word, or clear the filters."
                : `${results.length} ${results.length === 1 ? "article" : "articles"} found`}
      </p>

      <div className="mt-2">{isFiltering ? results ? <PostList posts={results} /> : null : children}</div>
    </>
  )
}
