import { Metadata } from "next";
import Link from "next/link";

import { SmallLabel } from "@/components/matchbox/Matchbox";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  alternates: { canonical: "/write-for-us" },
  title: "Write for Us",
  description:
    "What the Link Flame blog takes, and what to send when you pitch an article.",
};

const TOPICS = [
  "Zero-waste swaps that save money",
  "What is in clean beauty products",
  "Checklists for lower-waste travel",
  "Using less energy at home",
];

const PITCH = [
  { title: "A working title", body: "It can change later." },
  { title: "An outline", body: "With the 3 to 5 things a reader should take away." },
  { title: "Your sources", body: "Where each claim comes from. Pick ones we can open and read." },
  { title: "1 or 2 writing samples", body: "Links are fine." },
];

export default function WriteForUsPage() {
  return (
    <div className="pb-20">
      <section className="grid items-start gap-x-20 gap-y-12 lg:grid-cols-[1fr_1.15fr] lg:pt-6">
        <div>
          <h1>Pitch us an article</h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            The blog is for practical pieces that help people waste less without the guilt. If you
            can write clearly and show where your facts come from, we want to hear from you.
          </p>
          <SmallLabel art="news" tone="yellow" className="mt-10 hidden w-64 lg:block" />
        </div>

        <section aria-labelledby="pitch-heading" className="border-2 border-foreground p-6 sm:p-10">
          <h2 id="pitch-heading">What to send</h2>
          <ul className="mt-5 divide-y divide-border">
            {PITCH.map((item) => (
              <li key={item.title} className="py-4">
                <h3>{item.title}</h3>
                <p className="mt-1! text-muted-foreground">{item.body}</p>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-5 w-full sm:w-auto">
            <Link href="/contact">Send your pitch</Link>
          </Button>
        </section>
      </section>

      <section className="mt-16 grid gap-x-20 gap-y-12 border-t-2 border-foreground pt-10 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <h2>What we do not take</h2>
          <p className="mt-4 max-w-lg text-lg">
            Articles written around affiliate links, and work that is not your own.
          </p>
        </div>
        <div>
          <h2>What we are looking for</h2>
          <ul className="mt-4 divide-y divide-border border-y border-border text-lg">
            {TOPICS.map((topic) => (
              <li key={topic} className="py-3">
                {topic}
              </li>
            ))}
          </ul>
          <p className="mt-5">
            <Link href="/blogs" className="link font-bold">
              Read the blog
            </Link>{" "}
            first, to see how we write.
          </p>
        </div>
      </section>
    </div>
  );
}
