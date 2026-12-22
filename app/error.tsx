'use client'

import { useEffect } from 'react'
import Link from 'next/link'

import { StatusPage } from '@/components/layout/status-page'
import { Button } from '@/components/ui/button'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error(error)
    }
  }, [error])

  return (
    <StatusPage title="Something went wrong" tone="red">
      <p className="mt-4 max-w-lg text-lg text-muted-foreground">
        This page broke on our side. Trying again often fixes it. If it keeps happening,{' '}
        <Link href="/contact" className="link text-foreground">
          tell us
        </Link>
        {error.digest ? <> and give this code: <code className="font-mono text-foreground">{error.digest}</code></> : null}.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Button size="lg" onClick={() => reset()}>Try again</Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">Go to the home page</Link>
        </Button>
      </div>
    </StatusPage>
  )
}
