import Link from "next/link"

import { labelTitle, productLabel } from "@/components/matchbox/labels"
import { Matchbox } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"
import { GUIDES } from "@/config/guides"

export function GuidesSection() {
  return (
    <section aria-labelledby="guides-heading" className="py-16 lg:py-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h2 id="guides-heading">Our free guides</h2>
          <p className="mt-3 max-w-xl text-lg text-muted-foreground">
            PDFs we write ourselves. Download one, print the worksheets, and keep it.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/guides">All guides</Link>
        </Button>
      </div>

      <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((guide) => (
          <li key={guide.slug}>
            <Link href={`/guides#${guide.slug}`} className="group block">
              <Matchbox {...productLabel(guide.title)} title={labelTitle(guide.title)} bottom="Free PDF guide" peek />
              <h3 className="mt-4 underline-offset-4 group-hover:underline">{guide.title}</h3>
              <span className="mt-2 block text-muted-foreground">{guide.subtitle}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
