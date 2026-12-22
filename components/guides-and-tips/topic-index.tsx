import Link from "next/link"

import type { TopicSubject } from "@/components/guides-and-tips/subjects"

/** The subject's smaller pages, with a plain word about the state they are in. */
export function TopicIndex({ subject }: { subject: TopicSubject }) {
  return (
    <section
      aria-labelledby="topics-heading"
      className="grid gap-6 border-t-2 border-foreground py-12 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-16"
    >
      <div>
        <h2 id="topics-heading">Pages still being written</h2>
        <p className="mt-4! max-w-[45ch] text-muted-foreground">
          Each one has a few pointers and links to what we already have on it. The full articles
          are not written yet.
        </p>
      </div>
      <ul className="gap-x-10 sm:columns-2">
        {Object.entries(subject.topics).map(([slug, topic]) => (
          <li key={slug} className="break-inside-avoid border-b border-border">
            <Link
              href={`${subject.href}/${slug}`}
              className="quiet-link flex min-h-12 items-center py-2 text-lg font-bold leading-snug"
            >
              {topic.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
