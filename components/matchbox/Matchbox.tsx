import type { CSSProperties } from "react"

import { LabelArt, type LabelArtName } from "@/components/matchbox/LabelArt"
import { cn } from "@/lib/utils"

export type Tone = "red" | "yellow" | "teal" | "white"

export const TONE_CLASS: Record<Tone, string> = {
  red: "tone-red",
  yellow: "tone-yellow",
  teal: "tone-teal",
  white: "tone-white",
}

interface MatchboxProps {
  art: LabelArtName
  tone?: Tone
  /** The big lettering. Decorative when the same words are beside the box. */
  title: string
  /** The two small lines real labels carry: maker at the top, contents below. */
  top?: string
  bottom?: string
  /** 0 to 45: how far the tray is pulled out, in percent of the box. */
  open?: number
  /** Slide the tray a little into the gap when the link around the box is hovered. */
  peek?: boolean
  className?: string
}

/**
 * One matchbox: the shop's way of showing a thing that has no photograph.
 * Hidden from assistive technology, because the name, contents and price are
 * always in the text next to it.
 */
export function Matchbox({
  art,
  tone = "red",
  title,
  top = "Link Flame",
  bottom,
  open = 0,
  peek = false,
  className,
}: MatchboxProps) {
  const style = {
    "--reach": `${open}%`,
    ...(open ? { "--open": `${(open / (100 - open)) * 100 - 2}%` } : {}),
  } as CSSProperties

  return (
    <span aria-hidden="true" className={cn("matchbox", className)} style={style}>
      <span className={cn("matchbox-tray", peek && "matchbox-peek")} />
      <span className="matchbox-sleeve">
        <span className={cn("matchbox-label", TONE_CLASS[tone])}>
          <span className="matchbox-frame grid-cols-[1fr_1.05fr]">
            <span className="flex min-w-0 flex-col justify-between p-[3cqw] pr-0">
              <span className="text-[3.1cqw] font-bold leading-tight">{top}</span>
              <span
                data-voice="display"
                className="font-display text-[10.4cqw] leading-[0.88] text-balance"
              >
                {title}
              </span>
              <span className="text-[3.1cqw] font-bold leading-tight">{bottom}</span>
            </span>
            <LabelArt name={art} className="size-full self-center p-[1.6cqw]" />
          </span>
        </span>
        <span className="matchbox-striker striker" />
      </span>
    </span>
  )
}

interface SmallLabelProps {
  art: LabelArtName
  tone?: Tone
  className?: string
}

/** Just the printed label, for headings and small tiles: picture and keyline. */
export function SmallLabel({ art, tone = "red", className }: SmallLabelProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("small-label block aspect-[6/5] rounded-md", TONE_CLASS[tone], className)}
    >
      <span className="block size-full p-[5cqw]">
        <span className="block size-full rounded-sm border-[max(1.5px,1.2cqw)] border-[hsl(var(--art-1))] p-[4cqw]">
          <LabelArt name={art} className="size-full" />
        </span>
      </span>
    </span>
  )
}
