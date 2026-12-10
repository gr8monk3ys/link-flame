"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  COOKIE_SETTINGS_EVENT,
  openCookieSettings,
  useCookieConsent,
  writeCookieConsent,
} from "@/lib/cookie-consent"

const CHOICE = "min-h-11 flex-1 sm:min-h-0 sm:flex-none"

/**
 * A hairline-topped strip of opaque paper at the foot of the viewport. Shown
 * until the visitor accepts or declines, and again from the footer's "Cookie
 * settings". Accept and Decline share one button style so neither is the
 * nudged choice. It is a region, not a modal: the page stays usable. The
 * layout renders it first in <body> so keyboard users reach it before the page.
 */
export function CookieConsent() {
  const consent = useCookieConsent()
  const [reopened, setReopened] = useState(false)
  const regionRef = useRef<HTMLElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const open = () => {
      returnFocusRef.current = document.activeElement as HTMLElement | null
      setReopened(true)
    }
    window.addEventListener(COOKIE_SETTINGS_EVENT, open)
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, open)
  }, [])

  // Opened on request: move focus in so keyboard users land on the choice.
  useEffect(() => {
    if (reopened) regionRef.current?.focus()
  }, [reopened])

  const visible = consent === null || reopened
  if (!visible) return null

  function choose(choice: "accepted" | "declined") {
    writeCookieConsent(choice)
    setReopened(false)
    returnFocusRef.current?.focus()
    returnFocusRef.current = null
  }

  return (
    <section
      ref={regionRef}
      tabIndex={-1}
      aria-label="Cookies"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <div className="container flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="max-w-2xl space-y-1">
          <p className="label-mono" aria-hidden="true">
            Cookies
          </p>
          <p className="text-sm text-muted-foreground">
            Google and Vercel Analytics count visits, and load only if you
            accept. Cart and sign-in cookies are always on.{" "}
            <Link href="/privacy" className="ink-underline text-foreground">
              Privacy policy
            </Link>
          </p>
        </div>
        {/* 44px, half-width each on phones (thumb reach); the compact pair on wider screens. */}
        <div className="flex shrink-0 gap-2">
          <Button type="button" variant="outline" className={CHOICE} onClick={() => choose("declined")}>
            Decline
          </Button>
          <Button type="button" variant="outline" className={CHOICE} onClick={() => choose("accepted")}>
            Accept
          </Button>
        </div>
      </div>
    </section>
  )
}

/** The footer's way back to the choice. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      Cookie settings
    </button>
  )
}
