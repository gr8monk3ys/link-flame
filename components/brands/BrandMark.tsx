import { TONE_CLASS, type Tone } from '@/components/matchbox/Matchbox'
import { cn } from '@/lib/utils'

/**
 * Stand-in for a brand logo we do not have: the brand's initials, printed in
 * one of the label colours. The colour is chosen from the name, so a brand
 * keeps it everywhere. When a real logo exists, callers show that instead.
 */

const TONES: readonly Tone[] = ['red', 'yellow', 'teal', 'white']

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = words[0]
  const last = words[words.length - 1]
  if (first === undefined || last === undefined) return '?'
  if (words.length === 1) return first.charAt(0).toUpperCase()
  return (first.charAt(0) + last.charAt(0)).toUpperCase()
}

function toneFor(name: string): Tone {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 997
  }
  return TONES[hash % TONES.length] ?? 'red'
}

export interface BrandMarkProps {
  name: string
  className?: string
}

export function BrandMark({ name, className }: BrandMarkProps) {
  return (
    <div aria-hidden="true" className={cn('small-label size-full select-none rounded-md', TONE_CLASS[toneFor(name)], className)}>
      {/* SVG text scales with its box, so the same mark works in a list and at the top of a page. */}
      <svg viewBox="0 0 120 100" className="size-full">
        <text
          x="60"
          y="53"
          dominantBaseline="central"
          textAnchor="middle"
          fontSize="58"
          data-voice="display"
          className="font-display"
          fill="hsl(var(--art-1))"
        >
          {initialsOf(name)}
        </text>
      </svg>
    </div>
  )
}

export default BrandMark
