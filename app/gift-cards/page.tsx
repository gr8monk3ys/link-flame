import { Metadata } from 'next'
import Link from 'next/link'

import { GiftCardBalance } from '@/components/gift-cards/GiftCardBalance'
import { GiftCardPurchase } from '@/components/gift-cards/GiftCardPurchase'
import { GIFT_CARD_SALES_OPEN } from '@/config/constants'

export const metadata: Metadata = {
  alternates: { canonical: "/gift-cards" },
  title: 'Gift Cards',
  description: 'Check a Link Flame gift card balance and use it at checkout.',
  openGraph: {
    title: 'Gift Cards',
    description: 'Check a Link Flame gift card balance and use it at checkout.',
    type: 'website',
  },
}

function GiftCardSalesClosed() {
  return (
    <div className="grid items-start gap-x-20 gap-y-10 pb-20 lg:grid-cols-[1fr_1.15fr] lg:pt-6">
      <div>
        <h1>Gift cards</h1>
        <p className="mt-5 max-w-md text-xl leading-normal">
          Gift cards are not on sale right now. If you already have one, check what is left on it
          here, then use it at checkout.
        </p>
        <p className="mt-6 max-w-md text-muted-foreground">
          Lost the code, or something looks wrong?{' '}
          <Link href="/contact" className="link text-foreground">
            Write to us
          </Link>{' '}
          with your order details.
        </p>
      </div>
      <GiftCardBalance />
    </div>
  )
}

const TERMS = [
  {
    question: 'How does it work?',
    answer:
      'You get a 16-character code. Enter it at checkout and the balance comes off the order. If the order costs less than the balance, the rest stays on the card.',
  },
  {
    question: 'Does it expire?',
    answer:
      'Yes, gift cards are valid for 1 year from the date of purchase. The balance checker shows the date.',
  },
  {
    question: 'Can I use two on one order?',
    answer:
      'No, one gift card per order. If the order costs more than the balance, you pay the rest another way.',
  },
  {
    question: 'Can I get a refund?',
    answer:
      'Gift card purchases are final and non-refundable. If you return something you bought with a gift card, the amount goes back on the card.',
  },
]

export default function GiftCardsPage() {
  if (!GIFT_CARD_SALES_OPEN) return <GiftCardSalesClosed />

  return (
    <div className="pb-20">
      <h1>Gift cards</h1>
      <p className="mt-5 max-w-xl text-lg text-muted-foreground">
        Pick an amount and pay. The code shows on this page as soon as the payment goes through.
      </p>

      <div className="mt-10 grid items-start gap-x-14 gap-y-12 lg:grid-cols-[1.4fr_1fr]">
        <GiftCardPurchase />
        <GiftCardBalance />
      </div>

      <section aria-labelledby="terms-heading" className="mt-16 lg:mt-24">
        <h2 id="terms-heading">Before you buy one</h2>
        <dl className="mt-7 border-t-2 border-foreground">
          {TERMS.map((item) => (
            <div key={item.question} className="grid gap-x-12 gap-y-1 border-b border-border py-5 md:grid-cols-[1fr_1.7fr]">
              <dt className="text-lg font-bold">{item.question}</dt>
              <dd className="max-w-xl text-lg text-muted-foreground">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
