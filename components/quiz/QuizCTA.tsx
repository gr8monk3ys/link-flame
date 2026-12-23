import Link from 'next/link'

import { LabelArt } from '@/components/matchbox/LabelArt'
import { Button } from '@/components/ui/button'

/** The way in for someone who does not know what to replace first. */
export function QuizCTA() {
  return (
    <section aria-labelledby="quiz-heading" className="bleed tone-red">
      <div className="grid items-center gap-8 py-14 sm:grid-cols-[1fr_minmax(0,14rem)] lg:grid-cols-[1fr_minmax(0,20rem)] lg:py-16">
        <div>
          <h2 id="quiz-heading" className="text-[clamp(2.4rem,4.6vw,4rem)]">
            Not sure where to start?
          </h2>
          <p className="mt-4 max-w-xl text-lg">
            Five quick questions about your home, then the guides that fit it. It takes about
            two minutes, and you don&rsquo;t need an account.
          </p>
          <Button asChild size="lg" className="mt-7">
            <Link href="/quiz">Take the quiz</Link>
          </Button>
        </div>
        <LabelArt name="match" className="hidden w-full sm:block" />
      </div>
    </section>
  )
}
