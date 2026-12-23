import type { Metadata } from "next"
import Link from "next/link"

import { cleanTransport } from "@/components/guides-and-tips/subjects"
import { TopicIndex } from "@/components/guides-and-tips/topic-index"
import { TransportCalculator } from "@/components/guides-and-tips/transport-calculator"

export const metadata: Metadata = {
  alternates: { canonical: "/guides-and-tips/clean-transport" },
  title: "Clean Transportation",
  description:
    "Work out a year of your commute by car, transit, e-bike or on foot: the distance, the CO₂ and the cost.",
}

export default function CleanTransportPage() {
  return (
    <>
      <section id="commute-calculator" className="bleed tone-teal -mt-8 scroll-mt-20">
        <div className="py-10 lg:py-14">
          <Link href="/guides-and-tips" className="link tap font-bold">
            Guides and tips
          </Link>
          <h1 className="mt-2 max-w-[18ch]">Clean transportation: what does your commute add up to?</h1>
          <TransportCalculator />
        </div>
      </section>

      <section
        aria-labelledby="habits-heading"
        className="grid gap-6 py-12 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-16"
      >
        <h2 id="habits-heading">Smaller changes that still count</h2>
        <ul className="divide-y divide-border text-lg">
          <li className="pb-4">Walk, cycle or take transit for the short trips.</li>
          <li className="py-4">Combine errands into one drive, and keep the tires properly inflated.</li>
          <li className="py-4">When you buy gear, choose what can be repaired.</li>
          <li className="pt-4">
            Going further than work? See{" "}
            <Link href="/guides-and-tips/sustainable-travel" className="link font-bold">
              what to pack and how to book
            </Link>
            .
          </li>
        </ul>
      </section>

      <TopicIndex subject={cleanTransport} />
    </>
  )
}
