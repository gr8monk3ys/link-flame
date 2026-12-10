/**
 * Cookie consent state, shared by the banner (which writes the choice), the
 * analytics loader (which reads it) and the footer's "Cookie settings" link
 * (which reopens the banner). Analytics may not load until the visitor has
 * actively accepted; declining has to mean something.
 */

import { useEffect, useState } from 'react'

export const COOKIE_CONSENT_KEY = 'cookie-consent'

/** Fired on the window when the stored choice changes, so listeners re-read it. */
export const COOKIE_CONSENT_EVENT = 'cookie-consent-change'

/** Fired on the window to show the banner again after a choice was made. */
export const COOKIE_SETTINGS_EVENT = 'cookie-settings-open'

export type CookieConsent = 'accepted' | 'declined' | null

export function readCookieConsent(): CookieConsent {
  try {
    const stored = window.localStorage.getItem(COOKIE_CONSENT_KEY)
    return stored === 'accepted' || stored === 'declined' ? stored : null
  } catch {
    // Storage can throw in private modes; treat it as "no choice made".
    return null
  }
}

export function writeCookieConsent(consent: Exclude<CookieConsent, null>): void {
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, consent)
  } catch {
    // Storage unavailable: the event below still applies the choice to this page.
  }
  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT))
}

export function openCookieSettings(): void {
  window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT))
}

/**
 * The stored choice, or `undefined` until it has been read after mount (the
 * server render cannot know it). Updates when the banner writes a new choice
 * or another tab does, so analytics start without a reload.
 */
export function useCookieConsent(): CookieConsent | undefined {
  const [consent, setConsent] = useState<CookieConsent | undefined>(undefined)

  useEffect(() => {
    const sync = () => setConsent(readCookieConsent())
    sync()
    window.addEventListener(COOKIE_CONSENT_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(COOKIE_CONSENT_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return consent
}
