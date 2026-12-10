"use client"

import Script from "next/script"
import { Analytics as VercelAnalytics } from "@vercel/analytics/next"
import { useCookieConsent } from "@/lib/cookie-consent"

// Both Google Analytics and Vercel Web Analytics load only after the visitor
// accepts in the cookie banner, and start in the same tab without a reload.
//
// No nonce prop: on nonce-policy routes `strict-dynamic` trusts scripts that
// next/script inserts from the already-trusted bundle; elsewhere the policy
// allows the googletagmanager host directly. See lib/csp.ts.
export function Analytics() {
  const consent = useCookieConsent()
  if (consent !== "accepted") return null

  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

  return (
    <>
      <VercelAnalytics />
      {gaId && (
        <>
          <Script
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
          />
          <Script
            id="google-analytics"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}');
          `,
            }}
          />
        </>
      )}
    </>
  )
}
