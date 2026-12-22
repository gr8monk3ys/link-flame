'use client'

import { useEffect } from 'react'
import Link from 'next/link'

import { SmallLabel } from '@/components/matchbox/Matchbox'
import { Button } from '@/components/ui/button'

export default function BlogsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error(error)
    }
  }, [error])

  return (
    <div className="grid items-center gap-8 py-10 sm:grid-cols-[14rem_1fr] sm:gap-14 lg:py-16">
      <SmallLabel art="burnt" tone="red" className="w-40 sm:w-full" />
      <div>
        <h1>The blog did not load</h1>
        <p className="mt-4! max-w-[45ch] text-lg">
          Something went wrong on our side. Trying again usually fixes it.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button size="lg" onClick={() => reset()}>Try again</Button>
          <Link href="/" className="link tap font-bold">Go to the home page</Link>
        </div>
      </div>
    </div>
  )
}
