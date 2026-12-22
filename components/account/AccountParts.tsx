import type { ReactNode } from "react"
import Link from "next/link"

import type { LabelArtName } from "@/components/matchbox/LabelArt"
import { Matchbox, SmallLabel, TONE_CLASS, type Tone } from "@/components/matchbox/Matchbox"
import { labelTitle, productLabel } from "@/components/matchbox/labels"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The way back up, at the top of every account page. */
export function BackLink({ href = "/account", children = "Back to your account" }: { href?: string; children?: ReactNode }) {
  return (
    <Link href={href} className="link tap mb-4 font-semibold">
      {children}
    </Link>
  )
}

export function AccountSpinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex justify-center py-20" role="status">
      <span className="loading-spinner" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

interface NoticeProps {
  art: LabelArtName
  tone?: Tone
  title: string
  as?: "h1" | "h2"
  children?: ReactNode
  /** The one button (or two) that goes somewhere useful. */
  action?: ReactNode
  className?: string
}

/** One label, one sentence, one way on: empty, signed-out and error states. */
export function Notice({ art, tone = "yellow", title, as: Heading = "h1", children, action, className }: NoticeProps) {
  return (
    <div className={cn("grid items-center gap-6 py-6 sm:grid-cols-[12rem_1fr] sm:gap-12", className)}>
      <SmallLabel art={art} tone={tone} className="max-w-36 sm:max-w-none" />
      <div>
        <Heading>{title}</Heading>
        {children && <div className="mt-4 max-w-lg text-lg text-muted-foreground">{children}</div>}
        {action && <div className="mt-6 flex flex-wrap gap-3">{action}</div>}
      </div>
    </div>
  )
}

export function SignInNeeded({ to, callbackUrl }: { to: string; callbackUrl: string }) {
  return (
    <div className="pb-16">
      <Notice
        art="key"
        title={`Sign in to ${to}`}
        action={
          <Button asChild size="lg">
            <Link href={`/auth/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`}>Sign in</Link>
          </Button>
        }
      />
    </div>
  )
}

/** The top of the page when there is a guide to hand over: the box, open. */
export function GuideBand({ guide, children }: { guide: string; children: ReactNode }) {
  const label = productLabel(guide)
  return (
    <section className={cn("bleed -mt-8", TONE_CLASS[label.tone === "yellow" ? "teal" : "yellow"])}>
      <div className="grid gap-10 py-10 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16 lg:py-14">
        <div className="min-w-0">{children}</div>
        <Matchbox {...label} title={labelTitle(guide)} bottom="PDF guide" open={24} className="max-w-sm max-sm:hidden lg:max-w-none" />
      </div>
    </section>
  )
}
