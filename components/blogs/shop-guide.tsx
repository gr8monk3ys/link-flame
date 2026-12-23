import Link from "next/link"

import { Matchbox, type Tone, TONE_CLASS } from "@/components/matchbox/Matchbox"
import { labelTitle, productLabel } from "@/components/matchbox/labels"
import { Button } from "@/components/ui/button"
import { guidesFor } from "@/config/guides"
import { cn } from "@/lib/utils"

/** A ground the box stands out on. */
const BAND: Record<Tone, Tone> = { red: "yellow", teal: "yellow", white: "red", yellow: "teal" }

/** The free guide that is closest to what the page is about. */
export function ShopGuide({ about, tone }: { about?: string; tone?: Tone }) {
  const [guide] = guidesFor(about)
  const label = productLabel(guide.title)

  return (
    <section
      aria-labelledby="shop-guide-heading"
      className={cn("bleed", TONE_CLASS[tone ?? BAND[label.tone]])}
    >
      <div className="grid items-center gap-8 py-12 sm:grid-cols-[1fr_1.2fr] sm:gap-12 lg:gap-20 lg:py-16">
        <Matchbox {...label} title={labelTitle(guide.title)} bottom="Free PDF guide" open={20} />
        <div>
          <h2 id="shop-guide-heading">{guide.title}</h2>
          <p className="mt-4! max-w-[45ch] text-lg">{guide.subtitle}</p>
          <p className="mt-3!">One of our free PDF guides, {guide.pages} pages.</p>
          <Button asChild size="lg" className="mt-6">
            <Link href={`/guides#${guide.slug}`}>See what is in it</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
