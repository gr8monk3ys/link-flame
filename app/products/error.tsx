'use client'

import { useEffect } from 'react'
import Link from 'next/link'

import { StatusPage } from '@/components/layout/status-page'
import { Button } from '@/components/ui/button'

export default function ProductsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error(error)
    }
  }, [error])

  return (
    <StatusPage title="The shelf did not load" tone="red">
      <p className="mt-4 max-w-lg text-lg text-muted-foreground">
        That is our fault. Try again in a moment, or look through the swaps we checked, which
        do not need the shop to be up.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Button size="lg" onClick={() => reset()}>Try again</Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/swaps">See the checked swaps</Link>
        </Button>
      </div>
    </StatusPage>
  )
}
