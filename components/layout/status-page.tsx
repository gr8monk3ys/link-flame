import type { ReactNode } from "react"

import type { LabelArtName } from "@/components/matchbox/LabelArt"
import { SmallLabel, type Tone } from "@/components/matchbox/Matchbox"

interface StatusPageProps {
  title: string
  art?: LabelArtName
  tone?: Tone
  /** `h2` when the page around it already has its `h1`. */
  as?: "h1" | "h2"
  /** One plain sentence, then the way out. */
  children: ReactNode
}

/** Empty, broken, offline and not-found pages: one label, one sentence, one button. */
export function StatusPage({ title, art = "burnt", tone = "yellow", as: Heading = "h1", children }: StatusPageProps) {
  return (
    <div className="grid items-center gap-8 pb-20 pt-4 sm:grid-cols-[minmax(0,16rem)_1fr] sm:gap-12 lg:gap-20 lg:py-20">
      <SmallLabel art={art} tone={tone} className="w-full max-w-48 sm:max-w-none" />
      <div>
        <Heading>{title}</Heading>
        {children}
      </div>
    </div>
  )
}
