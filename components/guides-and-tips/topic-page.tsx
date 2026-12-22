import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import type { TopicSubject } from "@/components/guides-and-tips/subjects"
import { SmallLabel } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"

export interface TopicPageProps {
  params: Promise<{ topic: string }>
}

/** Only the topics we list exist; a made-up address is a 404, not a page. */
function findTopic(subject: TopicSubject, slug: string) {
  const topic = Object.hasOwn(subject.topics, slug) ? subject.topics[slug] : undefined
  if (!topic) notFound()
  return topic
}

export async function topicMetadata(
  subject: TopicSubject,
  { params }: TopicPageProps
): Promise<Metadata> {
  const { topic } = await params
  const { title } = findTopic(subject, topic)
  return {
    title: `${title} | ${subject.title}`,
    description: `A few pointers on ${title.toLowerCase()}, and what Link Flame already has on it.`,
  }
}

/** A topic whose article is not written: what we can say now, and where to go. */
export async function TopicPage({
  subject,
  params,
}: TopicPageProps & { subject: TopicSubject }) {
  const { topic } = await params
  const { title, links: own = [] } = findTopic(subject, topic)
  const links = [...own, ...subject.links]
    .filter((link, i, all) => all.findIndex((other) => other.href === link.href) === i)
    .slice(0, 4)

  return (
    <div className="pb-14 lg:pb-20">
      <header className="grid gap-6 border-b-2 border-foreground pb-10 sm:grid-cols-[1fr_12rem] sm:items-end lg:pt-4">
        <div>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-3 font-bold">
              <li>
                <Link href="/guides-and-tips" className="link tap">Guides and tips</Link>
              </li>
              <li className="flex items-center gap-x-3">
                <span aria-hidden="true">/</span>
                <Link href={subject.href} className="link tap">{subject.title}</Link>
              </li>
            </ol>
          </nav>
          <h1 className="mt-4">{title}</h1>
          <p className="mt-4! max-w-[50ch] text-lg text-muted-foreground">
            We have not written this article yet. Here is what holds for the whole subject, and
            what we already have that comes close.
          </p>
        </div>
        <SmallLabel art={subject.art} tone={subject.tone} className="hidden sm:block" />
      </header>

      <div className="grid gap-12 pt-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20 lg:pt-14">
        <section aria-labelledby="pointers-heading">
          <h2 id="pointers-heading">In the meantime</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-lg marker:text-primary">
            {subject.principles.map((principle) => (
              <li key={principle}>{principle}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="closest-heading">
          <h2 id="closest-heading">What we already have</h2>
          <ul className="mt-2 divide-y divide-border">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="group block py-4">
                  <span className="block text-xl font-bold underline-offset-4 group-hover:underline">
                    {link.label}
                  </span>
                  <span className="block text-muted-foreground">{link.note}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-6 h-auto min-h-11 whitespace-normal py-2">
            <Link href={subject.href}>Back to {subject.title.toLowerCase()}</Link>
          </Button>
        </section>
      </div>
    </div>
  )
}
