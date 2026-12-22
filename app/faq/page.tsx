import type { ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"

import { SupportLink } from "@/components/legal/SupportLink"
import { Button } from "@/components/ui/button"
import { LIMITS, formatCurrency } from "@/config/constants"
import { SWAPS } from "@/config/swaps"

export const metadata: Metadata = {
  alternates: { canonical: "/faq" },
  title: "FAQ",
  description: "Answers about Link Flame's guides: what we sell, downloads, payment, shipping, refunds and contact.",
}

const GROUPS: { title: string; questions: { question: string; answer: ReactNode }[] }[] = [
  {
    title: "Before you buy",
    questions: [
      {
        question: "What is Link Flame?",
        answer: (
          <p>
            A small shop for low-waste living. We sell PDF guides that we write ourselves. We do not
            resell other brands.
          </p>
        ),
      },
      {
        question: "What do you sell?",
        answer: (
          <p>
            Three guides: The Waste Audit Workbook, The One-Swap Kitchen and The Plastic-Free
            Bathroom Field Guide. The Swap Starter Set is all three together.{" "}
            <Link href="/products" className="link text-foreground">See the guides</Link>.
          </p>
        ),
      },
      {
        question: "Do you sell the checked swaps?",
        answer: (
          <p>
            No. Those {SWAPS.length} pages are free, and they link to the shops of other brands. We
            do not sell or ship those products.
          </p>
        ),
      },
      {
        question: "How can I pay?",
        answer: (
          <p>
            With a major credit card, through Stripe. Stripe handles your payment information, and we
            never store your card details.
          </p>
        ),
      },
      {
        question: "Do you ship anything?",
        answer: (
          <>
            <p>Not today. Guides are downloads and have no shipping charge.</p>
            <p className="mt-3!">
              Printed items are not for sale right now. When they are, they ship to the United States
              only, for {formatCurrency(5.99)} per order, and orders of{" "}
              {formatCurrency(LIMITS.freeShippingThreshold)} or more ship free. Delivery in the U.S. is
              usually 5&ndash;10 business days from the order. See the{" "}
              <Link href="/shipping-policy" className="link text-foreground">shipping policy</Link>.
            </p>
          </>
        ),
      },
    ],
  },
  {
    title: "After you buy",
    questions: [
      {
        question: "How do I get my guide?",
        answer: (
          <p>
            Your download links are on the order confirmation page and in an email as soon as payment
            goes through. Each link works for up to 10 downloads, so save the files after you
            download them.
          </p>
        ),
      },
      {
        question: "Where can I see my order?",
        answer: (
          <p>
            In your account, on{" "}
            <Link href="/account/orders" className="link text-foreground">Your orders</Link>. For
            an earlier order of printed items, we email you a tracking number when they ship.
          </p>
        ),
      },
      {
        question: "Can I get my money back?",
        answer: (
          <>
            <p>Yes. Digital guides have a 30-day money-back refund: email us and we refund you.</p>
            <p className="mt-3!">
              Printed items are made to order, so we cannot take them back for size or change of mind.
              If one arrives misprinted, damaged or defective, send us a photo within 30 days of
              delivery and we will reprint it or refund you. Full details are in the{" "}
              <Link href="/return-policy" className="link text-foreground">return policy</Link>.
            </p>
          </>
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
]

/** Nine short answers, so all of them are open: nothing to click, and the browser's own search works. */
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
