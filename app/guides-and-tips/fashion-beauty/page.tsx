import type { Metadata } from "next"
import Link from "next/link"

import { fashionBeauty } from "@/components/guides-and-tips/subjects"
import { SwapRows } from "@/components/guides-and-tips/swap-rows"
import { TopicIndex } from "@/components/guides-and-tips/topic-index"
import { LabelArt, type LabelArtName } from "@/components/matchbox/LabelArt"
import { type Tone, TONE_CLASS } from "@/components/matchbox/Matchbox"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  alternates: { canonical: "/guides-and-tips/fashion-beauty" },
  title: "Eco Fashion & Beauty Guide",
  description:
    "Three rules for a wardrobe that lasts and three for the bathroom shelf, with checked swaps from other brands.",
}

const CUPBOARDS: { title: string; art: LabelArtName; tone: Tone; rules: [string, string][] }[] = [
  {
    title: "The wardrobe",
    art: "clothes",
    tone: "red",
    rules: [
      ["Choose quality over quantity", "One coat you wear for years beats three you do not."],
      ["Consider second-hand", "Look there before you look at anything new."],
      ["Support ethical brands", "Favor the ones that say who made it, and where."],
    ],
  },
  {
    title: "The bathroom shelf",
    art: "bathroom",
    tone: "yellow",
    rules: [
      ["Read the ingredient label", "The list on the back tells you more than the front does."],
      ["Look for plastic-free packaging", "Bars, tins, paper and refills all count."],
      ["Choose cruelty-free", "Check for a certifier's mark, not just the word."],
    ],
  },
]

export default function FashionBeautyPage() {
  return (
    <>
      <header className="pb-10 pt-2 lg:pt-6">
        <Link href="/guides-and-tips" className="link tap font-bold">
          Guides and tips
        </Link>
        <h1 className="mt-2 max-w-[16ch]">Fashion and beauty: finish what you have first</h1>
        <p className="mt-4! max-w-[55ch] text-lg text-muted-foreground">
          The shirt you own and the bottle that is half full are already made. When they are
          done, these are the rules for what replaces them.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        {CUPBOARDS.map((cupboard) => (
          <section
            key={cupboard.title}
            aria-label={cupboard.title}
            className={cn("rounded-md p-3", TONE_CLASS[cupboard.tone])}
          >
            <div className="h-full rounded-sm border-2 border-border p-5 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <h2>{cupboard.title}</h2>
                <LabelArt name={cupboard.art} className="w-24 shrink-0 sm:w-36" />
              </div>
              <ul className="mt-4 divide-y-2 divide-border">
                {cupboard.rules.map(([rule, why]) => (
                  <li key={rule} className="py-4">
                    <h3>{rule}</h3>
                    <p className="mt-1!">{why}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      <section
        aria-labelledby="shelf-heading"
        className="grid gap-6 py-12 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-16"
      >
        <div>
          <h2 id="shelf-heading">For the shelf, checked</h2>
          <p className="mt-4! max-w-[45ch] text-muted-foreground">
            From other brands. We do not sell or test these. Each page says what we could confirm
            and what we could not.
          </p>
          <Link href="/swaps" className="link tap mt-3 font-bold">
            See every checked swap
          </Link>
        </div>
        <SwapRows categories={["Bathroom"]} />
      </section>

      <TopicIndex subject={fashionBeauty} />
    </>
  )
}
