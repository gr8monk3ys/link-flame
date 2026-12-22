'use client'

import React from 'react'
import Link from 'next/link'
import { useCart } from '@/lib/providers/CartProvider'
import { cn } from '@/lib/utils'

interface CartLinkProps {
  className?: string
}

// Only there when there is something in it: the guides download without a cart.
// The item count sits on the corner of the button.
export function CartLink({ className }: CartLinkProps) {
  const { cart, hasInitializedCart } = useCart()
  const itemCount = cart?.items?.length || 0
  if (itemCount === 0) return null

  return (
    <Link
      href="/cart"
      className={cn('cta-secondary relative size-11 rounded-md', className)}
      aria-label={hasInitializedCart ? `Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}` : 'Cart'}
    >
      <svg aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        <circle cx="8" cy="21" r="1" />
        <circle cx="19" cy="21" r="1" />
        <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
      </svg>
      {hasInitializedCart && (
        <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-sm bg-primary px-1 text-sm font-bold text-primary-foreground">
          {itemCount}
        </span>
      )}
    </Link>
  )
}
