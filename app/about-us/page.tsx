import type { Metadata } from "next"
import Link from "next/link"

import { Matchbox, SmallLabel } from "@/components/matchbox/Matchbox"
import { SWAPS } from "@/config/swaps"

export const metadata: Metadata = {
  alternates: { canonical: "/about-us" },
  title: "About Us",
  description:
    "Link Flame writes free PDF guides to low-waste living, and checks other brands' swaps.",
}

const HERE = [
  {
    href: "/guides",
    name: "Our own guides",
    body: "Three PDFs we write ourselves. They are free, with nothing to sign up for.",
  },
  {
    href: "/swaps",
    name: `${SWAPS.length} checked swaps`,
    body: "Pages about other brands' products. Each one says what is proven and what is not.",
  },
  {
    href: "/free-guide",
    name: "A one-day count",
    body: "The short guide: one tally sheet, so you can count before you buy anything.",
  },
]

const NOT_HERE = [
  {
    name: "A checkout",
    body: "We sell nothing today. The checked swaps link to other shops, and a paid link says so next to it.",
  },
  {
    name: "Products we have not checked",
    body: "If we ever sell one, its page will say what is proven and what is not, like the swap pages do.",
  },
  {
    name: "Numbers from nowhere",
    body: "Where we state an impact number, we say how we got it. Where we have none, we say that.",
  },
  {
    name: "Badges we have not earned",
    body: "We hold no certifications, and we are not a member of 1% for the Planet. We want to join once we have revenue to give.",
  },
]

const QUESTIONS = [
  {
    question: "What is it made of?",
    answer:
      "And what happens to it at the end of its life? Something that lasts for years beats something you throw away.",
  },
  {
    question: "Who makes it?",
    answer:
      "Guides are ours. For another brand's product, the swap page names the maker and links to the maker's own page.",
  },
  {
    question: "What does it replace?",
    answer:
      "If it stands in for a single-use item, we say which one. If we give a number, we say how we counted.",
  },
  {
    question: "Is it still right?",
    answer:
      "We reread our own guides and pages, and fix what is wrong or out of date. Swap pages carry the date we last read the source.",
  },
]

export default function AboutUsPage() {
  return (
    <div className="pb-20">
      <section className="grid items-center gap-10 pb-14 lg:grid-cols-[1.25fr_1fr] lg:gap-20 lg:pb-20 lg:pt-8">
        <div>
          <h1>Small, on purpose</h1>
          <p className="mt-6 max-w-xl text-xl leading-normal">
            Link Flame is for everyday swaps: the bottle, brush and wrap you use daily, minus the
            plastic. The guides are free, and we wrote all of them.
          </p>
        </div>
        <Matchbox
          art="set"
          tone="yellow"
          title="The whole box"
          bottom={`Contents: 4 free guides, ${SWAPS.length} checked swaps`}
          open={24}
        />
      </section>

      <section className="bleed tone-teal">
        <div className="grid gap-12 py-14 lg:grid-cols-2 lg:gap-0 lg:py-20">
          <div className="lg:pr-16">
            <h2>What is here</h2>
            <ul className="mt-6 divide-y divide-border">
              {HERE.map((item) => (
                <li key={item.name} className="py-5 first:pt-0">
                  <Link href={item.href} className="link tap text-xl font-bold">
                    {item.name}
                  </Link>
                  <p className="mt-1! max-w-md text-muted-foreground">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:border-l lg:border-border lg:pl-16">
            <h2>What is not</h2>
            <ul className="mt-6 divide-y divide-border">
              {NOT_HERE.map((item) => (
                <li key={item.name} className="py-5 first:pt-0">
                  <h3 className="font-sans text-xl font-bold">{item.name}</h3>
                  <p className="mt-1! max-w-md text-muted-foreground">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="questions-heading" className="py-16 lg:py-24">
        <h2 id="questions-heading" className="max-w-xl">
          Four questions before anything goes on the site
        </h2>
        <dl className="mt-9 border-t-2 border-foreground">
          {QUESTIONS.map((item) => (
            <div
              key={item.question}
              className="grid gap-x-12 gap-y-1 border-b border-border py-6 md:grid-cols-[1fr_1.7fr]"
            >
              <dt className="font-display text-[1.625rem] leading-tight" data-voice="display">
                {item.question}
              </dt>
              <dd className="max-w-xl text-lg text-muted-foreground">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="touch-heading">
        <h2 id="touch-heading">Write to us, or for us</h2>
        <ul className="mt-8 grid gap-10 md:grid-cols-2">
          <li>
            <Link href="/contact" className="group grid grid-cols-[6.5rem_1fr] items-center gap-6 sm:grid-cols-[9rem_1fr]">
              <SmallLabel art="letter" tone="red" />
              <span>
                <span className="block text-xl font-bold underline-offset-4 group-hover:underline">Send a message</span>
                <span className="mt-1 block text-muted-foreground">
                  A question about an order or a guide, or a mistake you found.
                </span>
              </span>
            </Link>
          </li>
          <li>
            <Link href="/write-for-us" className="group grid grid-cols-[6.5rem_1fr] items-center gap-6 sm:grid-cols-[9rem_1fr]">
              <SmallLabel art="news" tone="white" />
              <span>
                <span className="block text-xl font-bold underline-offset-4 group-hover:underline">Pitch an article</span>
                <span className="mt-1 block text-muted-foreground">
                  What the blog takes, and what to send us.
                </span>
              </span>
            </Link>
          </li>
        </ul>
      </section>
    </div>
  )
}
