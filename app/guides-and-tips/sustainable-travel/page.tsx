import type { Metadata } from "next"
import Link from "next/link"

import { travel } from "@/components/guides-and-tips/subjects"
import { SwapRows } from "@/components/guides-and-tips/swap-rows"
import { SmallLabel } from "@/components/matchbox/Matchbox"

export const metadata: Metadata = {
  alternates: { canonical: "/guides-and-tips/sustainable-travel" },
  title: "Sustainable Travel",
  description:
    "Simple, practical tips to travel lighter: reduce emissions, pack smarter, and support local communities.",
}

const PACK = [
  ["A bottle", "Fill it after security, and again at every stop."],
  ["A tote", "It weighs nothing and carries lunch, laundry or shopping."],
  ["Utensils", "A fork, a spoon and a napkin cover most takeout."],
  ["A small container", "For leftovers, snacks and whatever you did not finish."],
] as const

const CHOICES = [
  {
    title: "Go by land if you can",
    body: "Take the train or the bus, or share a car, when the route allows it.",
  },
  {
    title: "If you fly, fly direct",
    body: "When flying is necessary, pick a direct route and pack light.",
  },
  {
    title: "Spend where it stays",
    body: "Choose places that are locally owned: small businesses, women-owned businesses, the café that is not a chain.",
  },
] as const

export default function SustainableTravelPage() {
  return (
    <>
      <section className="bleed tone-yellow -mt-8">
        <div className="grid items-start gap-8 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-14">
          <div>
            <Link href="/guides-and-tips" className="link tap font-bold">
              Guides and tips
            </Link>
            <h1 className="mt-2">Travel light, throw away less</h1>
            <p className="mt-4! max-w-[42ch] text-lg">
              A few things in your bag save a lot of cups, cutlery and bottles. The rest is how you
              get there and where you spend.
            </p>
            <SmallLabel art={travel.art} tone="red" className="mt-8 hidden w-56 lg:block" />
          </div>
          <div className="tone-white rounded-md border-2 border-ink p-5 sm:p-8">
            <h2>Pack these four</h2>
            <ul className="mt-3 divide-y divide-ink/25">
              {PACK.map(([item, why]) => (
                <li key={item} className="grid grid-cols-[1.75rem_1fr] gap-x-4 py-4">
                  <span aria-hidden="true" className="mt-0.5 size-7 rounded-sm border-[3px] border-ink" />
                  <div>
                    <h3>{item}</h3>
                    <p className="mt-1!">{why}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="have-heading"
        className="grid gap-6 border-b-2 border-foreground py-12 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-16"
      >
        <div>
          <h2 id="have-heading">If you do not own one yet</h2>
          <p className="mt-4! max-w-[45ch] text-muted-foreground">
            A jam jar and a fork from the drawer work. If you would rather buy, we checked these
            from other brands. We do not sell or test them.
          </p>
        </div>
        <SwapRows
          slugs={["klean-kanteen-classic-18oz", "to-go-ware-bamboo-utensil-set", "keepcup-original-clear"]}
        />
      </section>

      <section aria-labelledby="choices-heading" className="py-12 lg:py-16">
        <h2 id="choices-heading">Three choices before you go</h2>
        <ul className="mt-6 grid gap-8 lg:grid-cols-3 lg:gap-12">
          {CHOICES.map((choice) => (
            <li key={choice.title}>
              <h3>{choice.title}</h3>
              <p className="mt-2! text-muted-foreground">{choice.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8! text-lg">
          The day-to-day version is under{" "}
          <Link href="/guides-and-tips/clean-transport" className="link font-bold">
            getting around
          </Link>
          , with a calculator for your commute.
        </p>
      </section>
    </>
  )
}
