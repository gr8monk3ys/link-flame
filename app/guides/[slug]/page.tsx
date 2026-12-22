/** One free guide, with the products other people's tests support for it. */
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { PickList } from "@/components/guides/pick-list"
import { labelTitle, productLabel } from "@/components/matchbox/labels"
import { Matchbox } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"
import { GUIDES } from "@/config/guides"
import { PICKS_READ_ON, picksFor } from "@/config/picks"
import { formatCheckedDate } from "@/lib/swaps"
import type { PageProps } from "@/types/next"

export const dynamicParams = false

export function generateStaticParams() {
  return GUIDES.map(({ slug }) => ({ slug }))
}

const findGuide = (slug: string) => GUIDES.find((guide) => guide.slug === slug)

export async function generateMetadata({ params }: PageProps<{ slug: string }>): Promise<Metadata> {
  const guide = findGuide((await params).slug)
  if (!guide) return { title: "Guide not found" }
  const title = `${guide.title}, a free PDF guide`
  return {
    title,
    description: guide.subtitle,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: { title, description: guide.subtitle, type: "article" },
  }
}

export default async function GuidePage({ params }: PageProps<{ slug: string }>) {
  const guide = findGuide((await params).slug)
  if (!guide) notFound()
  const picks = picksFor(guide.slug)

  return (
    <article className="pb-20">
      <Link href="/guides" className="link tap font-semibold">
        All free guides
      </Link>

      <div className="mt-6 grid items-center gap-10 sm:grid-cols-[1.5fr_1fr] lg:gap-20">
        <div>
          <h1>{guide.title}</h1>
          <p className="mt-4 max-w-[45ch] text-lg text-muted-foreground">{guide.subtitle}</p>
          <ul className="mt-5 max-w-[60ch] list-disc space-y-1 pl-5 marker:text-primary">
            {guide.inside.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button asChild size="lg">
              <a href={guide.href} download>
                Download the free PDF
              </a>
            </Button>
            <span className="text-muted-foreground">{guide.pages} pages, US Letter</span>
          </div>
        </div>
        <div className="hidden sm:block">
          <Matchbox
            {...productLabel(guide.title)}
            title={labelTitle(guide.title)}
            bottom="Free PDF guide"
          />
        </div>
      </div>

      <section aria-labelledby="picks-heading" className="pt-16 lg:pt-24">
        {picks.length > 0 ? (
          <>
            <h2 id="picks-heading">If you do need to buy something</h2>
            <div className="mb-9 mt-4 max-w-[62ch] space-y-3 text-lg">
              <p>
                We have not tested these, and we do not sell them. Each one was used and written up
                by someone else, and we list what they disliked too.
              </p>
              <p className="text-muted-foreground">
                The guide works without any of it. Use up what you own first. Prices and tests were
                read on {formatCheckedDate(PICKS_READ_ON)}, so check the shop for today&rsquo;s price.
              </p>
            </div>
            <PickList picks={picks} />
          </>
        ) : (
          <>
            <h2 id="picks-heading">Nothing to buy for this one</h2>
            <p className="mt-4 max-w-[62ch] text-lg text-muted-foreground">
              You need a pen and a week of your own trash. Once you know your biggest pile, the
              other two guides show what other people&rsquo;s tests found.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2">
              {GUIDES.filter((other) => picksFor(other.slug).length > 0).map((other) => (
                <li key={other.slug}>
                  <Link href={`/guides/${other.slug}`} className="link tap font-semibold">
                    {other.title}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </article>
  )
}
