import type { ReactNode } from "react"
import Link from "next/link"

import type { Subject } from "@/components/guides-and-tips/subjects"
import { LabelArt } from "@/components/matchbox/LabelArt"
import { TONE_CLASS } from "@/components/matchbox/Matchbox"
import { cn } from "@/lib/utils"

/** A subject's label, opened out into the top of its page. */
export function SubjectBand({
  subject,
  title,
  children,
}: {
  subject: Subject
  title: string
  children: ReactNode
}) {
  return (
    <section className={cn("bleed -mt-8", TONE_CLASS[subject.tone])}>
      <div className="grid items-center gap-8 py-10 sm:grid-cols-[1fr_minmax(0,14rem)] lg:grid-cols-[1fr_minmax(0,22rem)] lg:gap-16 lg:py-14">
        <div>
          <Link href="/guides-and-tips" className="link tap font-bold">
            Guides and tips
          </Link>
          <h1 className="mt-2">{title}</h1>
          {children}
        </div>
        <LabelArt name={subject.art} className="hidden w-full sm:block" />
      </div>
    </section>
  )
}
