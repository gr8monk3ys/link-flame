'use client'

import { useEffect } from 'react'
import Link from 'next/link'

import { Notice } from '@/components/account/AccountParts'
import { Button } from '@/components/ui/button'

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error(error)
    }
  }, [error])

  return (
    <div className="pb-20">
      <Notice
        art="burnt"
        title="Admin panel error"
        action={
          <>
            <Button size="lg" onClick={() => reset()}>Try again</Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/">Go home</Link>
            </Button>
          </>
        }
      >
        Something went wrong loading the admin panel.
      </Notice>
    </div>
  )
}
