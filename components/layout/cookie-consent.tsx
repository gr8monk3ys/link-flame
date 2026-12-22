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

const CHOICE = "flex-1"

/**
 * A small slip at the foot of the screen. Shown until the visitor accepts or
 * declines, and again from the footer's "Cookie settings". Accept and Decline
 * share one button style so neither is the nudged choice. It is a region, not
 * a modal: the page stays usable. The layout renders it first in <body> so
 * keyboard users reach it before the page.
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
      className="fixed inset-x-0 bottom-0 z-50 border-t-[3px] border-foreground bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:bottom-4 sm:right-4 sm:max-w-sm sm:rounded-md sm:border-[3px]"
    >
      <div className="flex flex-col gap-3">
        <p className="text-sm leading-snug">
          Google and Vercel Analytics count visits, and load only if you accept.
          Cart and sign-in cookies are always on.{" "}
          <Link href="/privacy" className="link">
            Privacy policy
          </Link>
        </p>
        {/* Same size, same style, half the width each. */}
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
