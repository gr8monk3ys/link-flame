'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { cn, formatPrice } from '@/lib/utils'

// Preset amounts for quick selection
const PRESET_AMOUNTS = [25, 50, 100, 150, 200] as const
const MIN_CUSTOM_AMOUNT = 10
const MAX_CUSTOM_AMOUNT = 500

interface PurchasedGiftCard {
  id: string
  code: string
  amount: number
  balance: number
  status: string
  expiresAt: string | null
}

interface GiftCardPurchaseProps {
  onPurchaseComplete?: (giftCard: PurchasedGiftCard) => void
  className?: string
}

export function GiftCardPurchase({ onPurchaseComplete, className }: GiftCardPurchaseProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(50)
  const [customAmount, setCustomAmount] = useState<string>('')
  const [isCustom, setIsCustom] = useState(false)
  const [recipientName, setRecipientName] = useState('')
  const [recipientEmail, setRecipientEmail] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [csrfToken, setCsrfToken] = useState<string | null>(null)
  const [purchasedCard, setPurchasedCard] = useState<PurchasedGiftCard | null>(null)

  // Fetch CSRF token on mount
  useEffect(() => {
    async function fetchCsrfToken() {
      try {
        const response = await fetch('/api/csrf')
        if (response.ok) {
          const data = await response.json()
          setCsrfToken(data.token)
        }
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          console.error('Failed to fetch CSRF token:', error)
        }
      }
    }
    fetchCsrfToken()
  }, [])

  // Returning from Stripe Checkout: confirm payment and reveal the code.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const sessionId = params.get('gift_card_session')
    if (!sessionId) return

    params.delete('gift_card_session')
    const query = params.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`)

    async function confirmPurchase(id: string) {
      setIsLoading(true)
      try {
        const response = await fetch(`/api/gift-cards/purchase?session_id=${encodeURIComponent(id)}`)
        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.error?.message || 'Could not confirm your gift card payment')
        }
        const giftCard: PurchasedGiftCard = data.data
        setPurchasedCard(giftCard)
        toast.success('Paid. Here is your gift card.')
        onPurchaseComplete?.(giftCard)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not confirm your gift card payment')
      } finally {
        setIsLoading(false)
      }
    }
    confirmPurchase(sessionId)
  }, [onPurchaseComplete])

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount)
    setIsCustom(false)
    setCustomAmount('')
  }

  const handleCustomAmountFocus = () => {
    setIsCustom(true)
    setSelectedAmount(null)
  }

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9.]/g, '')
    setCustomAmount(value)
    setIsCustom(true)
    setSelectedAmount(null)
  }

  const getEffectiveAmount = (): number | null => {
    if (isCustom && customAmount) {
      const parsed = parseFloat(customAmount)
      if (!isNaN(parsed) && parsed >= MIN_CUSTOM_AMOUNT && parsed <= MAX_CUSTOM_AMOUNT) {
        return parsed
      }
      return null
    }
    return selectedAmount
  }

  const validateForm = (): string | null => {
    const amount = getEffectiveAmount()

    if (!amount) {
      if (isCustom && customAmount) {
        const parsed = parseFloat(customAmount)
        if (parsed < MIN_CUSTOM_AMOUNT) {
          return `Minimum amount is $${MIN_CUSTOM_AMOUNT}`
        }
        if (parsed > MAX_CUSTOM_AMOUNT) {
          return `Maximum amount is $${MAX_CUSTOM_AMOUNT}`
        }
      }
      return 'Please select or enter an amount'
    }

    if (recipientEmail && !/\S+@\S+\.\S+/.test(recipientEmail)) {
      return 'Please enter a valid email address'
    }

    if (message.length > 500) {
      return 'Message cannot exceed 500 characters'
    }

    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const validationError = validateForm()
    if (validationError) {
      toast.error(validationError)
      return
    }

    const amount = getEffectiveAmount()
    if (!amount) return

    setIsLoading(true)

    try {
      const response = await fetch('/api/gift-cards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(csrfToken && { 'X-CSRF-Token': csrfToken }),
        },
        body: JSON.stringify({
          amount,
          recipientName: recipientName || null,
          recipientEmail: recipientEmail || null,
          message: message || null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to purchase gift card')
      }

      // Payment happens on Stripe; the card is activated only once it is paid.
      window.location.href = data.data.checkoutUrl
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Gift card purchase error:', error)
      }
      toast.error(error instanceof Error ? error.message : 'Failed to purchase gift card')
      setIsLoading(false)
    }
  }

  const handlePurchaseAnother = () => {
    setPurchasedCard(null)
    setSelectedAmount(50)
    setCustomAmount('')
    setIsCustom(false)
    setRecipientName('')
    setRecipientEmail('')
    setMessage('')
  }

  // Show success state after purchase
  if (purchasedCard) {
    return (
      <section role="status" className={cn('tone-yellow rounded-md p-6 sm:p-10', className)}>
        <h2>Your gift card is ready</h2>
        <p className="mt-3 text-lg">Copy the code now, and send it to whoever it is for.</p>
        <p className="mt-6! font-mono text-2xl font-bold break-all" translate="no">
          {purchasedCard.code}
        </p>
        <p className="mt-2! text-lg">
          Worth {formatPrice(purchasedCard.amount)}
          {purchasedCard.expiresAt && (
            <>
              , until{' '}
              {new Date(purchasedCard.expiresAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </>
          )}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            onClick={() => {
              navigator.clipboard.writeText(purchasedCard.code)
              toast.success('Code copied')
            }}
          >
            Copy the code
          </Button>
          <Button onClick={handlePurchaseAnother} variant="outline">
            Buy another
          </Button>
        </div>
      </section>
    )
  }

  const amount = getEffectiveAmount()

  return (
    <section aria-labelledby="buy-gift-card" className={cn('border-2 border-foreground p-5 sm:p-8', className)}>
      <h2 id="buy-gift-card">Buy one</h2>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div role="group" aria-labelledby="amount-label">
          <Label id="amount-label">Amount</Label>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {PRESET_AMOUNTS.map((preset) => (
              <Button
                key={preset}
                type="button"
                aria-pressed={selectedAmount === preset && !isCustom}
                variant={selectedAmount === preset && !isCustom ? 'default' : 'outline'}
                onClick={() => handleAmountSelect(preset)}
              >
                ${preset}
              </Button>
            ))}
          </div>

          <div className="mt-4">
            <Label htmlFor="customAmount">Or another amount, ${MIN_CUSTOM_AMOUNT} to ${MAX_CUSTOM_AMOUNT}</Label>
            <Input
              id="customAmount"
              name="customAmount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="75"
              value={customAmount}
              onChange={handleCustomAmountChange}
              onFocus={handleCustomAmountFocus}
              className="mt-2 max-w-40"
            />
          </div>
        </div>

        <fieldset className="space-y-4 border-t border-border pt-5">
          <legend className="sr-only">Who it is for (optional)</legend>
          <p className="text-muted-foreground">The rest is optional.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="recipientName">Their name</Label>
              <Input
                id="recipientName"
                name="recipientName"
                type="text"
                autoComplete="off"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                maxLength={100}
                disabled={isLoading}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="recipientEmail">Their email</Label>
              <Input
                id="recipientEmail"
                name="recipientEmail"
                type="email"
                autoComplete="off"
                spellCheck={false}
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                maxLength={254}
                disabled={isLoading}
                className="mt-2"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="message">A message for them</Label>
            <Textarea
              id="message"
              name="message"
              autoComplete="off"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
              disabled={isLoading}
              rows={3}
              className="mt-2"
            />
          </div>
          {/* There is no gift card email yet (see GIFT_CARD_SALES_OPEN), so do not promise one. */}
          <p className="text-muted-foreground">
            You get the code on this page after you pay. We do not email it to them.
          </p>
        </fieldset>

        <Button type="submit" size="lg" className="w-full" disabled={isLoading || !amount}>
          {isLoading ? 'Opening Stripe…' : amount ? `Pay ${formatPrice(amount)} with Stripe` : 'Choose an amount'}
        </Button>
      </form>
    </section>
  )
}
