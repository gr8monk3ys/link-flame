import type { Metadata } from "next"
import Link from "next/link"

import { CarbonFootprintCalculator } from "@/components/guides-and-tips/carbon-footprint-calculator"
import { EnergySavingsCalculator } from "@/components/guides-and-tips/energy-savings-calculator"
import { SubjectBand } from "@/components/guides-and-tips/subject-band"
import { greenHome } from "@/components/guides-and-tips/subjects"
import { TopicIndex } from "@/components/guides-and-tips/topic-index"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  alternates: { canonical: "/guides-and-tips/green-home" },
  title: "Green Home & Garden",
  description:
    "Estimate your household's carbon footprint, and what energy upgrades might cost and save.",
}

export default function GreenHomePage() {
  return (
    <>
      <SubjectBand subject={greenHome} title="Green home and garden">
        <p className="mt-4! max-w-[45ch] text-lg">
          Start with the numbers, then decide what is worth changing. Both calculators run on
          this page and keep nothing you type.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href="#carbon-calculator">Your carbon footprint</a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#energy-calculator">What upgrades save</a>
          </Button>
        </div>
      </SubjectBand>

      <section id="carbon-calculator" aria-labelledby="carbon-heading" className="scroll-mt-20 py-12 lg:py-16">
        <h2 id="carbon-heading">What your household emits in a year</h2>
        <p className="mt-3! max-w-[60ch] text-lg text-muted-foreground">
          The fields start with example figures. Put in your own and the total follows.
        </p>
        <CarbonFootprintCalculator />
      </section>

      <section
        id="energy-calculator"
        aria-labelledby="energy-heading"
        className="scroll-mt-20 border-t-2 border-foreground py-12 lg:py-16"
      >
        <h2 id="energy-heading">What an energy upgrade might save</h2>
        <p className="mt-3! max-w-[60ch] text-lg text-muted-foreground">
          Tick the upgrades you are thinking about to see the cost, the saving and how long it
          takes to earn the money back.
        </p>
        <EnergySavingsCalculator />
      </section>

      <TopicIndex subject={greenHome} />

      <p className="border-t-2 border-foreground py-10 text-lg lg:py-12">
        Longer reads are on the blog, under{" "}
        <Link href="/blogs/categories/green-home" className="link font-bold">
          Green Home
        </Link>
        . Cleaners and laundry powder from other brands are in the{" "}
        <Link href="/swaps#cleaning" className="link font-bold">
          checked swaps
        </Link>
        .
      </p>
    </>
  )
}
