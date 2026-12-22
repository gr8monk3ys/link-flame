import type { Metadata } from "next"
import Link from "next/link"

import { FreeGuideForm } from "@/components/free-guide/free-guide-form"
import { TallySheet } from "@/components/free-guide/tally-sheet"
import { SmallLabel } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"
import { FREE_GUIDE } from "@/config/free-guide"

export const metadata: Metadata = {
  title: `Free guide: ${FREE_GUIDE.title}`,
  description:
    "A free 10-page PDF. Count what your household throws away for one day, then pick one thing to change. No scale, no sorting, no shopping list.",
  alternates: { canonical: "/free-guide" },
  openGraph: {
    title: `Free guide: ${FREE_GUIDE.title}`,
    description: FREE_GUIDE.summary,
    type: "article",
  },
}

// The PDF's own chapters, in order.
const CHAPTERS = [
  {
    title: "Read this first",
    description: "What one day of counting can tell you, and what it cannot.",
  },
  {
    title: "How to count",
    description:
      "Four rules: mark at the moment you throw it away, count items, count every bin, count the whole household.",
  },
  {
    title: "Your one-day tally",
    description: "The sheet itself. Print it, or fill it in on a tablet.",
  },
  {
    title: "Read your day",
    description: "Find your two biggest rows and ask three questions about the top one.",
  },
  {
    title: "One thing to try this week",
    description: "A seven-day trial that starts with what you already own.",
  },
  {
    title: "What a full week adds",
    description: "Why seven days of counting is a better sample than one.",
  },
] as const

const LIMITS = [
  "One day is a small sample. It misses the weekly shop, the takeout night and anything you buy once a month.",
  "The guide does not tell you how much your waste weighs.",
  "The guide does not tell you how much carbon a change saves.",
] as const

const NEEDS = [
  { label: "The sheet", value: "printed, or open on a tablet" },
  { label: "A pen", value: "kept where the trash is" },
  { label: "One day", value: "that looks roughly normal" },
] as const

export default function FreeGuidePage() {
  return (
    <div className="pb-20">
      <section className="bleed tone-yellow -mt-8">
        <div className="grid gap-x-16 gap-y-12 py-10 sm:py-14 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:py-16">
          <div>
            <h1>{FREE_GUIDE.title}</h1>
            <p className="mt-5 text-xl leading-normal">
              Most people begin a low-waste routine by buying something. This free{" "}
              <span className="whitespace-nowrap">{FREE_GUIDE.pages}-page</span> PDF does the opposite: you count for a day, and buy only if the count says to.
            </p>
            <FreeGuideForm />
            <p className="mt-5!">
              Rather not sign up?{" "}
              <a href={FREE_GUIDE.href} download={FREE_GUIDE.fileName} className="link tap font-bold">
                Just download it
              </a>
            </p>
          </div>
          <TallySheet />
        </div>
      </section>

      <section aria-labelledby="how-heading" className="grid gap-x-16 gap-y-8 py-16 lg:grid-cols-[1.7fr_1fr] lg:py-24">
        <div>
          <h2 id="how-heading">One day and a pen</h2>
          <p className="mt-5 max-w-xl text-lg">
            Each time something goes into the trash, the recycling or the compost, you make one mark
            on the sheet. You do not sort through garbage, and you do not weigh anything. A mark
            takes about five seconds.
          </p>
        </div>
        <dl className="divide-y divide-border self-start border-y-2 border-foreground">
          {NEEDS.map((need) => (
            <div key={need.label} className="grid grid-cols-[6rem_1fr] gap-4 py-3.5">
              <dt className="font-bold">{need.label}</dt>
              <dd className="text-muted-foreground">{need.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="inside-heading">
        <h2 id="inside-heading">What is inside</h2>
        <ol className="mt-7 border-t-2 border-foreground">
          {CHAPTERS.map((chapter) => (
            <li
              key={chapter.title}
              className="grid gap-x-12 gap-y-1 border-b border-border py-5 md:grid-cols-[1fr_1.7fr] md:items-baseline"
            >
              <h3>{chapter.title}</h3>
              <p className="mt-0! max-w-xl text-lg text-muted-foreground">{chapter.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="limits-heading" className="bleed mt-16 bg-muted lg:mt-24">
        <div className="grid gap-x-16 gap-y-6 py-14 lg:grid-cols-[1fr_1.7fr] lg:py-20">
          <h2 id="limits-heading">What one day cannot tell you</h2>
          <div className="max-w-2xl text-lg">
            <ul className="list-disc space-y-3 pl-5 marker:text-primary">
              {LIMITS.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
            <p className="mt-6 font-bold">
              It does show you which kinds of items repeat. That is enough to pick one thing to try
              this week.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="next-heading"
        className="grid items-center gap-x-16 gap-y-7 pt-16 sm:grid-cols-[minmax(0,14rem)_1fr] lg:pt-24"
      >
        <SmallLabel art="tally" tone="yellow" className="w-full max-w-44 sm:max-w-none" />
        <div>
          <h2 id="next-heading">Want the full week?</h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            The Waste Audit Workbook is the longer version: seven daily tally sheets, a weekly
            summary, a ranking worksheet and a page for a second audit 90 days later. It is free too.
          </p>
          <Button asChild variant="outline" size="lg" className="mt-6">
            <Link href="/guides">See all the guides</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
