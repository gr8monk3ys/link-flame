import type { Metadata } from "next"
import Link from "next/link"

import { GuideList } from "@/components/guides/guide-list"
import { SmallLabel } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"
import { FREE_GUIDE } from "@/config/free-guide"
import { GUIDES } from "@/config/guides"

export const metadata: Metadata = {
  alternates: { canonical: "/guides" },
  title: "Free PDF guides",
  description:
    "Three free PDF guides to wasting less at home: a week-long waste audit, a four-week kitchen plan and a bathroom field guide. No sign-up.",
}

export default function GuidesPage() {
  return (
    <div className="pb-20">
      <header className="grid items-end gap-x-16 gap-y-4 pb-10 pt-4 lg:grid-cols-[1.3fr_1fr] lg:pt-8">
        <h1>Free guides</h1>
        <p className="mt-0! max-w-[45ch] text-lg text-muted-foreground">
          We write these ourselves. Download any of them, print the worksheets, and pass them on.
          There is nothing to sign up for.
        </p>
      </header>

      <GuideList guides={GUIDES} />

      <section
        aria-labelledby="start-heading"
        className="grid items-center gap-x-16 gap-y-7 pt-14 sm:grid-cols-[minmax(0,14rem)_1fr] lg:pt-20"
      >
        <SmallLabel art="tally" tone="yellow" className="w-full max-w-44 sm:max-w-none" />
        <div>
          <h2 id="start-heading">Only have a day?</h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            {FREE_GUIDE.title} is the short version of the workbook: {FREE_GUIDE.pages} pages and
            one tally sheet.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button asChild size="lg" variant="outline">
              <a href={FREE_GUIDE.href} download={FREE_GUIDE.fileName}>
                Download {FREE_GUIDE.title}
              </a>
            </Button>
            <Link href="/free-guide" className="link tap font-bold">
              See what is in it
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
