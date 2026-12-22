import Link from "next/link"

import { labelTitle, productLabel } from "@/components/matchbox/labels"
import { Matchbox } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"
import type { Guide } from "@/config/guides"
import { picksFor } from "@/config/picks"

/** Guides one under the other: the box, what is in it, and the download. */
export function GuideList({ guides }: { guides: readonly Guide[] }) {
  return (
    <ul className="border-t-2 border-foreground">
      {guides.map((guide) => (
        <li
          key={guide.slug}
          id={guide.slug}
          className="grid scroll-mt-28 items-center gap-7 border-b-2 border-foreground py-9 sm:grid-cols-[minmax(0,18rem)_1fr] sm:gap-12 lg:py-12"
        >
          <Matchbox {...productLabel(guide.title)} title={labelTitle(guide.title)} bottom="Free PDF guide" />
          <div>
            <h2 className="text-card-title">{guide.title}</h2>
            <p className="mt-2 max-w-[50ch] text-lg text-muted-foreground">{guide.subtitle}</p>
            <ul className="mt-4 max-w-[60ch] list-disc space-y-1 pl-5 marker:text-primary">
              {guide.inside.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button asChild size="lg">
                <a href={guide.href} download aria-label={`Download ${guide.title}`}>
                  Download the PDF
                </a>
              </Button>
              <span className="text-muted-foreground">{guide.pages} pages, US Letter</span>
            </div>
            {picksFor(guide.slug).length > 0 ? (
              <Link href={`/guides/${guide.slug}`} className="link tap mt-3 font-bold">
                Products that suit it, tested by others
              </Link>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  )
}
