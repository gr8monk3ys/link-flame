import type { Metadata } from "next"
import Link from "next/link"

import { SubjectBand } from "@/components/guides-and-tips/subject-band"
import { appliances } from "@/components/guides-and-tips/subjects"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  alternates: { canonical: "/guides-and-tips/best-sustainable-appliances" },
  title: "Choosing Energy-Efficient Home Appliances",
  description:
    "Four checks before you replace an appliance, and what to look for in kitchen, laundry, and heating and cooling machines.",
}

const CHECKS = [
  {
    title: "Read the energy rating",
    body: "Look for Energy Star certification, and compare the yearly energy use printed for each model.",
  },
  {
    title: "Add up the whole cost",
    body: "Count the purchase price and the estimated yearly running cost together, not the price alone.",
  },
  {
    title: "Buy the right size",
    body: "Oversized machines waste energy and money. Measure what you wash, cool or cook now.",
  },
  {
    title: "Use the controls",
    body: "Timers and smart features can cut energy use, if you will set them. If you will not, do not pay for them.",
  },
] as const

const KINDS = [
  {
    title: "Kitchen",
    features: "Energy Star certification, accurate temperature control, a water-saving setting and materials that last.",
  },
  {
    title: "Laundry",
    features: "High-efficiency models, a cold wash, short cycles and, for dryers, heat pump technology.",
  },
  {
    title: "Heating and cooling",
    features: "A smart thermostat, separate control for each zone, air quality monitoring and energy recovery.",
  },
] as const

export default function SustainableAppliancesPage() {
  return (
    <>
      <SubjectBand subject={appliances} title="Before you buy an appliance">
        <p className="mt-4! max-w-[45ch] text-lg">
          If the one you have still works, that is the first thing to weigh up. When it is time,
          check these four things. We do not sell appliances and have not tested any.
        </p>
      </SubjectBand>

      <section aria-labelledby="checks-heading" className="py-12 lg:py-16">
        <h2 id="checks-heading">Four things to check</h2>
        <ul className="mt-6 grid gap-x-16 border-t-2 border-foreground sm:grid-cols-2">
          {CHECKS.map((check) => (
            <li key={check.title} className="border-b border-border py-6">
              <h3 className="text-3xl">{check.title}</h3>
              <p className="mt-2! max-w-[48ch] text-lg">{check.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="kinds-heading"
        className="grid gap-6 pb-12 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:pb-16"
      >
        <h2 id="kinds-heading">What to look for in each kind</h2>
        <dl className="divide-y divide-border">
          {KINDS.map((kind) => (
            <div key={kind.title} className="gap-6 py-4 first:pt-0 sm:grid sm:grid-cols-[12rem_1fr]">
              <dt className="text-xl font-bold">{kind.title}</dt>
              <dd className="text-lg">{kind.features}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="next-heading" className="border-t-2 border-foreground py-12 lg:py-16">
        <h2 id="next-heading">Will it pay for itself?</h2>
        <p className="mt-3! max-w-[55ch] text-lg text-muted-foreground">
          The upgrade calculator puts a cost, a yearly saving and a payback time on a new fridge,
          a thermostat, insulation or a set of bulbs.
        </p>
        <Button asChild variant="outline" size="lg" className="mt-6">
          <Link href="/guides-and-tips/green-home#energy-calculator">Try the upgrade calculator</Link>
        </Button>
      </section>
    </>
  )
}
