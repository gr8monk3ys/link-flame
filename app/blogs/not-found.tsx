import Link from "next/link"

import { SmallLabel } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"

export default function BlogNotFound() {
  return (
    <div className="grid items-center gap-8 py-10 sm:grid-cols-[14rem_1fr] sm:gap-14 lg:py-16">
      <SmallLabel art="burnt" tone="yellow" className="w-40 sm:w-full" />
      <div>
        {/* tests/e2e/blog.spec.ts reads these exact words. */}
        <h1>Blog Post Not Found</h1>
        <p className="mt-4! max-w-[45ch] text-lg">
          We have no article at this address. It may have been taken down, or the link may have
          a typing mistake in it.
        </p>
        <Button asChild size="lg" className="mt-7">
          <Link href="/blogs">See all articles</Link>
        </Button>
      </div>
    </div>
  )
}
