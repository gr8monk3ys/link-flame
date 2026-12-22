import type { ReactNode } from "react"

import type { LabelArtName } from "@/components/matchbox/LabelArt"
import { SmallLabel, type Tone } from "@/components/matchbox/Matchbox"
import { Input, type InputProps } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface AuthPageProps {
  art: LabelArtName
  tone?: Tone
  title: string
  intro?: ReactNode
  children: ReactNode
}

/** One printed label, one question, one form. */
export function AuthPage({ art, tone = "yellow", title, intro, children }: AuthPageProps) {
  return (
    <div className="grid gap-6 pb-20 pt-2 sm:grid-cols-[11rem_1fr] sm:gap-10 sm:pt-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
      <SmallLabel art={art} tone={tone} className="w-24 max-w-lg sm:w-full sm:self-start" />
      <div className="max-w-md">
        <h1>{title}</h1>
        {intro && <p className="mt-3! text-lg text-muted-foreground">{intro}</p>}
        <div className="mt-7">{children}</div>
      </div>
    </div>
  )
}

interface FieldProps extends InputProps {
  id: string
  label: ReactNode
  hint?: ReactNode
}

/** A visible label, the input, and one line of help when it needs it. */
export function Field({ id, label, hint, ...input }: FieldProps) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} className="mt-2" aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5! text-base text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

export function FormError({ children }: { children?: ReactNode }) {
  if (!children) return null
  return (
    <p role="alert" className="mt-0! rounded-md bg-destructive-muted px-4 py-3 font-bold text-destructive">
      {children}
    </p>
  )
}
