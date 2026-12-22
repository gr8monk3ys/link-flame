import { Metadata } from 'next'
import Link from 'next/link'

import { GiftCardBalance } from '@/components/gift-cards/GiftCardBalance'

export const metadata: Metadata = {
  alternates: { canonical: "/gift-cards/check-balance" },
  title: 'Check Gift Card Balance',
  description:
    'Check your Link Flame gift card balance. Enter your gift card code to see your current balance, transaction history, and expiration date.',
  openGraph: {
    title: 'Check Gift Card Balance',
    description: 'Check your Link Flame gift card balance and transaction history.',
    type: 'website',
  },
}

const HELP = [
  {
    question: 'Where is my code?',
    answer:
      'It was on the page you landed on after paying. If you no longer have it, contact us with your order details and we can help you recover it.',
  },
  {
    question: 'When does it expire?',
    answer:
      'The checker shows the date, if your card has one. Contact us if the date looks wrong.',
  },
  {
    question: 'How do I spend it?',
    answer:
      'Enter the code at checkout and the balance comes off your order. Anything left stays on the card.',
  },
]

export default function CheckBalancePage() {
  return (
    <div className="pb-20">
      <h1>What is left on your gift card?</h1>
      <p className="mt-5 max-w-xl text-lg text-muted-foreground">
        Enter the 16-character code to see the balance, what it was spent on and when it expires.
      </p>

      <div className="mt-10 grid items-start gap-x-16 gap-y-12 lg:grid-cols-[1.15fr_1fr]">
        <GiftCardBalance title="Your card" />

        <section aria-labelledby="help-heading">
          <h2 id="help-heading" className="text-card-title">Help with a card</h2>
          <dl className="mt-4 divide-y divide-border border-y border-border">
            {HELP.map((item) => (
              <div key={item.question} className="py-4">
                <dt className="font-bold">{item.question}</dt>
                <dd className="mt-1 text-muted-foreground">{item.answer}</dd>
              </div>
            ))}
          </dl>
          <Link href="/contact" className="link tap mt-4 font-bold">
            Contact us about a card
          </Link>
        </section>
      </div>
    </div>
  )
}
