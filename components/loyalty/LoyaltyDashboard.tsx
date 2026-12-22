'use client'

import React, { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'

import { AccountSpinner, BackLink, Notice, SignInNeeded } from '@/components/account/AccountParts'
import { Button } from '@/components/ui/button'
import { cn, formatDate, formatNumber, formatPrice } from '@/lib/utils'

/** A level of the points scheme, from LOYALTY_CONFIG. */
export interface LoyaltyLevel {
  name: string
  min: number
  multiplier: number
}

interface LoyaltySummary {
  availablePoints: number
  lifetimePoints: number
  tierInfo: {
    name: string
    multiplier: number
    benefits: string[]
  }
  nextTier: string | null
  pointsToNextTier: number
  maxDiscount: number
  config: {
    pointsPerDollar: number
    pointsPerDollarDiscount: number
    reviewPoints: number
    referralPoints: number
    signupBonus: number
  }
}

interface Transaction {
  id: string
  type: 'earned' | 'redeemed'
  points: number
  source?: string
  description?: string
  date: string
}

interface LoyaltyDashboardProps {
  levels: LoyaltyLevel[]
}

export function LoyaltyDashboard({ levels }: LoyaltyDashboardProps) {
  const { data: session, status } = useSession()
  const [summary, setSummary] = useState<LoyaltySummary | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      if (status !== 'authenticated') return

      setLoading(true)
      setError(null)

      try {
        const [balanceRes, historyRes] = await Promise.all([
          fetch('/api/loyalty/balance'),
          fetch('/api/loyalty/history?limit=10'),
        ])

        if (balanceRes.ok) {
          const balanceData = await balanceRes.json()
          if (balanceData.success) {
            setSummary(balanceData.data)
          }
        }

        if (historyRes.ok) {
          const historyData = await historyRes.json()
          if (historyData.success) {
            setTransactions(historyData.data.transactions)
          }
        }
      } catch (err) {
        setError('Your points did not load. Please try again.')
        if (process.env.NODE_ENV === 'development') {
          console.error('Failed to fetch loyalty data:', err)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [status])

  // `loading` only clears after an authenticated fetch, so a signed-out
  // visitor used to see the skeleton forever instead of the sign-in prompt.
  if (status === 'loading' || (status === 'authenticated' && loading)) {
    return <AccountSpinner label="Loading your points…" />
  }

  if (status !== 'authenticated' || !session) {
    return <SignInNeeded to="see your points" callbackUrl="/account/loyalty" />
  }

  if (error || !summary) {
    return (
      <div className="pb-20">
        <Notice
          art="burnt"
          title="Your points did not load"
          action={
            <Button size="lg" onClick={() => window.location.reload()}>
              Try again
            </Button>
          }
        >
          <span role="alert">This page could not reach them just now.</span>
        </Notice>
      </div>
    )
  }

  const { availablePoints, lifetimePoints, pointsToNextTier, config } = summary
  const current = levels.find((level) => level.name === summary.tierInfo.name) ?? levels[0]
  const next = levels.find((level) => level.min > lifetimePoints)
  const progress =
    next && current ? Math.min(1, Math.max(0, (lifetimePoints - current.min) / (next.min - current.min))) : 1

  return (
    <div className="pb-20">
      <section className="bleed tone-teal -mt-8">
        <div className="grid gap-8 py-10 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-20 lg:py-14">
          <div>
            <BackLink />
            <h1 className="text-display">
              {formatNumber(availablePoints)} {availablePoints === 1 ? 'point' : 'points'}
            </h1>
            <p className="mt-4! text-xl">
              Worth <strong>{formatPrice(summary.maxDiscount)}</strong> off your next order.
            </p>
          </div>
          <p className="mt-0! max-w-md text-lg lg:pb-2">
            {availablePoints >= config.pointsPerDollarDiscount
              ? 'Pick how many to use on the checkout page.'
              : `You can use them from ${config.pointsPerDollarDiscount} points up, on the checkout page.`}{' '}
            {config.pointsPerDollarDiscount} points take $1 off.
          </p>
        </div>
      </section>

      <div className="grid items-start gap-12 pt-12 lg:grid-cols-[1.7fr_1fr] lg:gap-20 lg:pt-16">
        <section aria-labelledby="history-heading">
          <h2 id="history-heading">Where they came from</h2>
          {transactions.length === 0 ? (
            <p className="mt-4! text-lg text-muted-foreground">
              Nothing yet. An order earns {config.pointsPerDollar} point for each $1 you pay.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-border border-y-2 border-foreground">
              {transactions.map((transaction) => (
                <li key={transaction.id} className="flex items-baseline justify-between gap-6 py-4">
                  <span className="min-w-0">
                    <span className="block wrap-break-word text-lg font-bold leading-snug">
                      {transaction.description || transaction.source}
                    </span>
                    <span className="block text-muted-foreground">{formatDate(transaction.date, 'long')}</span>
                  </span>
                  <span className="shrink-0 text-lg font-bold tabular-nums">
                    {transaction.type === 'earned' ? '+' : ''}
                    {formatNumber(transaction.points)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="levels-heading">
          <h2 id="levels-heading">Your level</h2>
          <p className="mt-3! text-muted-foreground">
            {next
              ? `You are ${formatNumber(pointsToNextTier)} points from ${next.name}. `
              : 'You are on the top level. '}
            Levels count every point you have ever earned, {formatNumber(lifetimePoints)} so far, even after you
            spend them.
          </p>
          {next && (
            <div className="progress-bar mt-4" aria-hidden="true">
              <div className="progress-bar-fill" style={{ transform: `scaleX(${progress})` }} />
            </div>
          )}
          <ul className="mt-5 divide-y divide-border border-y-2 border-foreground">
            {levels.map((level) => {
              const isCurrent = level === current
              return (
                <li key={level.name} className="flex justify-between gap-4 py-3">
                  <span className={cn(isCurrent && 'font-bold')}>
                    {level.name}
                    {isCurrent && <span className="text-muted-foreground">, you are here</span>}
                    <span className="block font-normal text-muted-foreground">
                      {level.min === 0 ? 'From the start' : `From ${formatNumber(level.min)} points`}
                    </span>
                  </span>
                  <span className={cn('text-right tabular-nums', isCurrent && 'font-bold')}>
                    {level.multiplier * config.pointsPerDollar} per $1
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
