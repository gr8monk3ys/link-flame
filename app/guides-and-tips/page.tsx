import type { Metadata } from "next"
import Link from "next/link"

import { SUBJECTS } from "@/components/guides-and-tips/subjects"
import { SmallLabel } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  alternates: { canonical: "/guides-and-tips" },
  title: "Eco Living Guide",
  description:
    "Free pages on six subjects: home and garden, zero waste, clothes and beauty, getting around, travel, and appliances.",
}

export default function EcoLivingPage() {
  return (
    <>
      <header className="grid items-end gap-x-16 gap-y-4 pb-10 pt-4 lg:grid-cols-[1.3fr_1fr] lg:pt-8">
        <h1>Pick a subject</h1>
        <p className="mt-0! max-w-[45ch] text-lg text-muted-foreground">
          Free pages and calculators on using less and throwing less away, at home and out of it.
        </p>
      </header>

      <ul className="grid gap-x-8 gap-y-7 pb-16 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-10 lg:pb-24">
        {SUBJECTS.map(({ title, href, art, tone, summary }) => (
          <li key={href}>
            <Link
              href={href}
              className="group grid grid-cols-[8.5rem_1fr] items-center gap-4 sm:block"
            >
              <SmallLabel art={art} tone={tone} />
              <span className="block sm:mt-4">
                <h2 className="text-[1.75rem] underline-offset-4 group-hover:underline sm:text-4xl">
                  {title}
                </h2>
                <span className="mt-1.5 block text-muted-foreground max-sm:leading-snug sm:mt-2">
                  {summary}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section aria-labelledby="quiz-heading" className="bleed bg-muted">
        <div className="grid items-center gap-6 py-12 sm:grid-cols-[1fr_auto] lg:py-16">
          <div>
            <h2 id="quiz-heading">None of these jumps out?</h2>
            <p className="mt-3! max-w-[50ch] text-lg">
              Five questions about your home will tell you what to swap first. It takes about two
              minutes.
            </p>
          </div>
          <Button asChild size="lg" className="justify-self-start">
            <Link href="/quiz">Take the quiz</Link>
          </Button>
        </div>
      </section>
    </>
  )
}
