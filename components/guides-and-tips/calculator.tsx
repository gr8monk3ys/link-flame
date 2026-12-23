"use client"

import type { ReactNode } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/**
 * A calculator's two halves. On a phone the answer comes first and stays under
 * the header while you fill in the fields, so you see it change; the detail
 * comes after the last field. On a wide screen both sit beside the fields.
 */
export function Calculator({
  fields,
  answer,
  detail,
}: {
  fields: ReactNode
  answer: ReactNode
  detail?: ReactNode
}) {
  return (
    <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[1.45fr_1fr] lg:gap-16">
      <div className="contents lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:block lg:self-start">
        <div className="sticky top-18 z-10 -mx-4 sm:mx-0 lg:static">{answer}</div>
        {detail ? <div className="order-last lg:mt-6">{detail}</div> : null}
      </div>
      <div className="min-w-0 lg:col-start-1 lg:row-start-1 max-lg:[&_:is(input,button,[role=slider])]:scroll-mt-16">{fields}</div>
    </div>
  )
}

/** The answer: one big number, printed on a panel. */
export function Answer({
  title,
  value,
  unit,
  children,
}: {
  title: string
  value: string
  unit: string
  children?: ReactNode
}) {
  return (
    <div role="status" aria-live="polite" className="tone-yellow px-4 py-3 sm:rounded-md lg:p-7">
      <p className="font-bold">{title}</p>
      <p className="mt-0! flex flex-wrap items-baseline gap-x-2 leading-none lg:mt-2!">
        <span data-voice="display" className="font-display text-5xl leading-none lg:text-7xl">
          {value}
        </span>{" "}
        <span className="text-lg font-bold">{unit}</span>
      </p>
      {children}
    </div>
  )
}

export function FieldGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t-2 border-foreground py-6 first:pt-5">
      <legend className="float-left mb-4 w-full">
        <h3>{title}</h3>
      </legend>
      <div className="clear-both grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

interface NumberFieldProps {
  id: string
  name: string
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: string
  inputMode?: "decimal" | "numeric"
}

export function NumberField({
  id,
  label,
  onChange,
  inputMode = "decimal",
  min = 0,
  step = "any",
  ...props
}: NumberFieldProps) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode={inputMode}
        autoComplete="off"
        min={min}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 h-12 text-lg font-bold"
        {...props}
      />
    </div>
  )
}

export function ChoiceField<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string
  label: string
  value: T
  onChange: (value: T) => void
  options: readonly (readonly [value: T, label: string])[]
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger id={id} className="mt-1.5 h-12 rounded-md text-lg font-bold">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(([option, text]) => (
            <SelectItem key={option} value={option}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export function CheckField({
  label,
  checked,
  onChange,
  children,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  children?: ReactNode
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 size-6 shrink-0 accent-primary"
      />
      <span>
        <span className="block text-lg font-bold leading-snug">{label}</span>
        {children}
      </span>
    </label>
  )
}

/** Rows of "what" and "how much". */
export function Figures({ rows }: { rows: readonly (readonly [label: string, value: string])[] }) {
  return (
    <dl className="divide-y divide-border">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-6 py-2.5">
          <dt>{label}</dt>
          <dd className="text-right font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The figures a calculator multiplies by, for anyone who wants to check it. */
export function Assumptions({ children }: { children: ReactNode }) {
  return (
    <details className="mt-4 border-t border-border">
      <summary className="cursor-pointer py-2.5 font-bold">What this assumes</summary>
      <div className="space-y-2 pb-3 text-base">{children}</div>
    </details>
  )
}
