'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn, formatPrice, formatDate } from '@/lib/utils'

interface GiftCardInfo {
  code: string
  balance: number
  initialBalance: number
  status: string
  expiresAt: string | null
  recipientName: string | null
  isValid: boolean
  validationMessage: string | null
  recentTransactions: Array<{
    amount: number
    type: string
    date: string
  }>
}

const STATUS: Record<string, string> = {
  ACTIVE: 'Active',
  REDEEMED: 'All spent',
  EXPIRED: 'Expired',
  CANCELLED: 'Cancelled',
  PENDING_PAYMENT: 'Waiting for payment',
}

const TRANSACTION: Record<string, string> = {
  PURCHASE: 'Card loaded',
  REDEMPTION: 'Spent on an order',
  REFUND: 'Refunded to the card',
}

interface GiftCardBalanceProps {
  className?: string
  /** The heading of the panel, when "Check a balance" would repeat the page's own. */
  title?: string
  onBalanceChecked?: (info: GiftCardInfo) => void
}

export function GiftCardBalance({ className, title = 'Check a balance', onBalanceChecked }: GiftCardBalanceProps) {
  const [code, setCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [giftCardInfo, setGiftCardInfo] = useState<GiftCardInfo | null>(null)
  const [error, setError] = useState<string | null>(null)

  const formatCodeInput = (value: string): string => {
    // Remove all non-alphanumeric characters and convert to uppercase
    const cleaned = value.replace(/[^A-Za-z0-9]/g, '').toUpperCase()

    // Add dashes every 4 characters for display
    const parts = cleaned.match(/.{1,4}/g) || []
    return parts.join('-').slice(0, 19) // Max 16 chars + 3 dashes
  }

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCodeInput(e.target.value)
    setCode(formatted)
    setError(null)
    setGiftCardInfo(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Remove dashes for API call
    const cleanCode = code.replace(/-/g, '')

    if (cleanCode.length !== 16) {
      setError('Please enter a valid 16-character gift card code')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/gift-cards/${cleanCode}`)
      const data = await response.json()

      if (!response.ok) {
        if (response.status === 404) {
          setError('Gift card not found. Please check the code and try again.')
        } else {
          throw new Error(data.error?.message || 'Failed to check balance')
        }
        setGiftCardInfo(null)
        return
      }

      const info: GiftCardInfo = data.data
      setGiftCardInfo(info)
      onBalanceChecked?.(info)
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Balance check error:', error)
      }
      setError(error instanceof Error ? error.message : 'Failed to check balance')
      setGiftCardInfo(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setCode('')
    setGiftCardInfo(null)
    setError(null)
  }

  return (
    <section aria-labelledby="gift-card-heading" className={cn('border-2 border-foreground p-5 sm:p-8', className)}>
      <h2 id="gift-card-heading">{title}</h2>

      <form onSubmit={handleSubmit} className="mt-6">
        <Label htmlFor="giftCardCode">Gift card code</Label>
        <Input
          id="giftCardCode"
          name="code"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="XXXX-XXXX-XXXX-XXXX"
          value={code}
          onChange={handleCodeChange}
          disabled={isLoading}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'gift-card-error' : undefined}
          className="mt-2 h-14 px-4 font-mono text-lg"
          maxLength={19}
        />
        {error && (
          <p id="gift-card-error" className="mt-2! font-bold text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-5 w-full sm:w-auto" disabled={isLoading}>
          {isLoading ? 'Checking…' : 'Check the balance'}
        </Button>
      </form>

      {giftCardInfo && (
        <div className="mt-8 border-t-2 border-foreground pt-6" role="status">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <p data-voice="display" className="font-display text-6xl leading-none">
              {formatPrice(giftCardInfo.balance)}
            </p>
            <p className="mt-0! text-muted-foreground">
              left of {formatPrice(giftCardInfo.initialBalance)}
            </p>
          </div>

          {giftCardInfo.validationMessage && (
            <p className="mt-4! bg-warning-muted p-3 font-bold text-warning">{giftCardInfo.validationMessage}</p>
          )}

          <dl className="mt-6 divide-y divide-border border-y border-border [&>div]:flex [&>div]:flex-wrap [&>div]:justify-between [&>div]:gap-x-6 [&>div]:py-2.5 [&_dt]:text-muted-foreground">
            <div>
              <dt>Card</dt>
              <dd className="font-mono" translate="no">{giftCardInfo.code}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd className="font-bold">{STATUS[giftCardInfo.status] ?? 'Not usable'}</dd>
            </div>
            {giftCardInfo.expiresAt && (
              <div>
                <dt>Expires</dt>
                <dd>
                  {new Date(giftCardInfo.expiresAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </dd>
              </div>
            )}
            {giftCardInfo.recipientName && (
              <div>
                <dt>For</dt>
                <dd>{giftCardInfo.recipientName}</dd>
              </div>
            )}
          </dl>

          {giftCardInfo.recentTransactions.length > 0 && (
            <>
              <h3 className="mt-7">What it was used for</h3>
              <ul className="mt-2 divide-y divide-border">
                {giftCardInfo.recentTransactions.map((tx, index) => (
                  <li key={index} className="flex items-baseline justify-between gap-4 py-2.5">
                    <span>
                      {TRANSACTION[tx.type] ?? 'Change'}
                      <span className="block text-muted-foreground">{formatDate(tx.date)}</span>
                    </span>
                    <span className="font-bold tabular-nums">
                      {tx.amount > 0 ? '+' : '-'}{formatPrice(Math.abs(tx.amount))}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <Button type="button" variant="outline" className="mt-6" onClick={handleReset}>
            Check another card
          </Button>
        </div>
      )}
    </section>
  )
}
