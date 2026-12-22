import type { ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { SupportLink } from "@/components/legal/SupportLink"
import { Button } from "@/components/ui/button"
import { SWAPS } from "@/config/swaps"

export const metadata: Metadata = {
  alternates: { canonical: "/faq" },
  title: "FAQ",
  description: "Answers about Link Flame: the free guides, the checked swaps, earlier orders and contact.",
}

const GROUPS: { title: string; questions: { question: string; answer: ReactNode }[] }[] = [
  {
    title: "The guides",
    questions: [
      {
        question: "What is Link Flame?",
        answer: (
          <p>
            A small site for low-waste living. We write free PDF guides, and we check what other
            brands say about their reusable products.
          </p>
        ),
      },
      {
        question: "Are the guides really free?",
        answer: (
          <p>
            Yes. <Link href="/guides" className="link text-foreground">Download any of them</Link>{" "}
            without an account or an email address. You can print them, copy them and pass them on,
            as long as you keep them whole and do not sell them.
          </p>
        ),
      },
      {
        question: "Do you sell anything?",
        answer: (
          <p>
            Not today. The {SWAPS.length} checked swap pages link to the shops of other brands. We do
            not sell or ship those products. If a link ever pays us, it will say so next to it.
          </p>
        ),
      },
      {
        question: "How do I reach a person?",
        answer: (
          <p>
            Write to us through <SupportLink className="link text-foreground" />.
          </p>
        ),
      },
    ],
  },
  {
    title: "If you bought something earlier",
    questions: [
      {
        question: "Where is my order?",
        answer: (
          <p>
            In your account, on{" "}
            <Link href="/account/orders" className="link text-foreground">Your orders</Link>. The
            download links in your confirmation email still work, up to 10 times each.
          </p>
        ),
      },
      {
        question: "Can I get my money back?",
        answer: (
          <p>
            A guide you paid for keeps its 30-day money-back refund: email us and we refund you.
            Printed items are covered if they arrive misprinted, damaged or defective. Full details
            are in the{" "}
            <Link href="/return-policy" className="link text-foreground">return policy</Link>.
          </p>
        ),
      },
    ],
  },
]

/** Six short answers, so all of them are open: nothing to click, and the browser's own search works. */
export default function FAQPage() {
  return (
    <div className="pb-20">
      <h1>Questions, answered</h1>

      {GROUPS.map((group) => (
        <section key={group.title} className="mt-12 grid gap-x-16 gap-y-4 lg:grid-cols-[1fr_2.4fr]">
          <h2 className="lg:sticky lg:top-28 lg:self-start">{group.title}</h2>
          <div className="border-t-2 border-foreground">
            {group.questions.map((item) => (
              <div
                key={item.question}
                className="grid gap-x-10 gap-y-2 border-b border-border py-6 md:grid-cols-[1fr_1.6fr]"
              >
                <h3 className="font-sans text-lg font-bold leading-snug">{item.question}</h3>
                <div className="text-muted-foreground">{item.answer}</div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="mt-16 flex flex-wrap items-center gap-x-10 gap-y-5">
        <h2>Not on the list?</h2>
        <Button asChild size="lg" variant="outline">
          <Link href="/contact">Ask us</Link>
        </Button>
      </section>
    </div>
  )
}
