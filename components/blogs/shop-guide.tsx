import Link from "next/link"

import { Matchbox, type Tone, TONE_CLASS } from "@/components/matchbox/Matchbox"
import { labelTitle, productLabel } from "@/components/matchbox/labels"
import { Button } from "@/components/ui/button"
import { forSaleWhere } from "@/lib/fulfillment"
import { prisma } from "@/lib/prisma"
import { cn, formatPrice } from "@/lib/utils"

/** A ground the box stands out on. */
const BAND: Record<Tone, Tone> = { red: "yellow", teal: "yellow", white: "red", yellow: "teal" }

const TOPICS: ReadonlyArray<[about: RegExp, guide: RegExp]> = [
  [/bathroom|shampoo|razor|beauty/i, /bathroom/i],
  [/kitchen|coffee|\btea\b|lunch|grocer|food/i, /kitchen/i],
]

/** The guide we sell that is closest to what the page is about. */
export async function ShopGuide({ about = "", tone }: { about?: string; tone?: Tone }) {
  const products = await prisma.product
    .findMany({
      where: forSaleWhere(),
      orderBy: [{ featured: "desc" }, { price: "asc" }],
      select: { id: true, title: true, subtitle: true, price: true, salePrice: true },
    })
    .catch(() => [])

  const wanted = TOPICS.find(([topic]) => topic.test(about))?.[1] ?? /audit/i
  const guide = products.find((product) => wanted.test(product.title)) ?? products[0]
  if (!guide) return null

  const label = productLabel(guide.title)

  return (
    <section
      aria-labelledby="shop-guide-heading"
      className={cn("bleed", TONE_CLASS[tone ?? BAND[label.tone]])}
    >
      <div className="grid items-center gap-8 py-12 sm:grid-cols-[1fr_1.2fr] sm:gap-12 lg:gap-20 lg:py-16">
        <Matchbox {...label} title={labelTitle(guide.title)} bottom="PDF guide" open={20} />
        <div>
          <h2 id="shop-guide-heading">{guide.title}</h2>
          {guide.subtitle ? <p className="mt-4! max-w-[45ch] text-lg">{guide.subtitle}</p> : null}
          <p className="mt-3!">
            A PDF guide from our shop, {formatPrice(guide.salePrice ?? guide.price).replace(/\.00$/, "")}.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href={`/products/${guide.id}`}>See what is in it</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
