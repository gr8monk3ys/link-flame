import type { Metadata } from "next"
import Link from "next/link"

import { SubjectBand } from "@/components/guides-and-tips/subject-band"
import { zeroWaste } from "@/components/guides-and-tips/subjects"
import { SwapRows } from "@/components/guides-and-tips/swap-rows"
import { Button } from "@/components/ui/button"
import { FREE_GUIDE } from "@/config/free-guide"

export const metadata: Metadata = {
  alternates: { canonical: "/guides-and-tips/zero-waste" },
  title: "Zero Waste Living Guide",
  description: "Actionable zero-waste tips and guides for reducing household waste.",
}

// These do happen in this order.
const STEPS = [
  {
    title: "Count",
    body: "Track your waste for a week, or start with one day. You are looking for the thing that turns up most.",
    slug: "assess",
    link: "More on counting",
  },
  {
    title: "Replace one thing",
    body: "Pick a reusable version of that one item. Leave everything else as it is until the swap has stuck.",
    slug: "replace",
    link: "More on replacing",
  },
  {
    title: "Keep it going",
    body: "Give it a place and a routine: bags by the door, a jar by the kettle. Then count again and pick the next one.",
    slug: "maintain",
    link: "More on keeping it going",
  },
] as const

export default function ZeroWastePage() {
  return (
    <>
      <SubjectBand subject={zeroWaste} title="Zero waste starts at the bin">
        <p className="mt-4! max-w-[45ch] text-lg">
          Nobody gets to zero. What works is finding the one thing you throw away most and
          dealing with that first.
        </p>
        <Button asChild size="lg" className="mt-7">
          <Link href="/free-guide">Get the free tally sheet</Link>
        </Button>
        <p className="mt-3!">
          {FREE_GUIDE.title}, a {FREE_GUIDE.pages}-page PDF.
        </p>
      </SubjectBand>

      <section aria-labelledby="steps-heading" className="py-12 lg:py-16">
        <h2 id="steps-heading">Three steps, then round again</h2>
        <ol className="mt-4 divide-y-2 divide-foreground">
          {STEPS.map((step, i) => (
            <li
              key={step.slug}
              className="grid grid-cols-[3rem_1fr] items-baseline gap-x-4 py-6 lg:grid-cols-[5rem_1fr_1.6fr] lg:gap-x-8"
            >
              <span
                aria-hidden="true"
                data-voice="display"
                className="font-display text-6xl leading-none text-primary lg:text-7xl"
              >
                {i + 1}
              </span>
              <h3 className="text-3xl lg:text-4xl">{step.title}</h3>
              <div className="col-start-2 lg:col-start-3">
                <p className="mt-2! max-w-[55ch] text-lg lg:mt-0!">{step.body}</p>
                <Link
                  href={`${zeroWaste.href}/${step.slug}`}
                  className="link tap mt-1 font-bold"
                >
                  {step.link}
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="rooms-heading" className="bleed bg-muted">
        <div className="py-12 lg:py-16">
          <h2 id="rooms-heading">Where the waste usually is</h2>
          <p className="mt-3! max-w-[60ch] text-lg text-muted-foreground">
            The products are from other brands. We do not sell or test them; each page says what
            we could confirm and what we could not.
          </p>
          <div className="mt-8 grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h3 className="text-3xl">Kitchen and food</h3>
              <p className="mt-2!">
                Plan meals so less food is wasted, shop with your own containers and bags, and
                compost what is left.
              </p>
              <div className="mt-3">
                <SwapRows categories={["Food packaging", "Produce bags"]} />
              </div>
              <Link href={`${zeroWaste.href}/kitchen`} className="link tap mt-2 font-bold">
                More on the kitchen
              </Link>
            </div>
            <div>
              <h3 className="text-3xl">Bathroom and personal care</h3>
              <p className="mt-2!">
                Look for toiletries without plastic, make the simple ones yourself, and choose
                cleaners you can refill.
              </p>
              <div className="mt-3">
                <SwapRows slugs={["hibar-maintain-shampoo-bar", "leaf-shave-leaf-two-razor", "bite-toothpaste-bits"]} />
              </div>
              <Link href={`${zeroWaste.href}/bathroom`} className="link tap mt-2 font-bold">
                More on the bathroom
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="next-heading" className="py-12 lg:py-16">
        <h2 id="next-heading">Room by room, on paper</h2>
        <p className="mt-3! max-w-[60ch] text-lg text-muted-foreground">
          Our free PDF guides take one room at a time. There are also longer articles{" "}
          <Link href="/blogs/categories/zero-waste" className="link font-bold text-foreground">
            on the blog
          </Link>
          .
        </p>
        <Button asChild variant="outline" size="lg" className="mt-6">
          <Link href="/guides">See the guides</Link>
        </Button>
      </section>
    </>
  )
}
