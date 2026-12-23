import Link from "next/link";

import { LabelArt } from "@/components/matchbox/LabelArt";
import { Button } from "@/components/ui/button";
import { FREE_GUIDE } from "@/config/free-guide";

export default function FreeGuideSection() {
  return (
    <section
      aria-labelledby="free-guide-heading"
      className="grid items-center gap-10 py-16 sm:grid-cols-[minmax(0,15rem)_1fr] lg:grid-cols-[minmax(0,24rem)_1fr] lg:gap-20 lg:py-24"
    >
      <LabelArt name="tally" className="mx-auto w-full max-w-56 [--art-1:var(--primary)] [--art-2:var(--foreground)] sm:max-w-none" />
      <div>
        <h2 id="free-guide-heading">Count before you buy</h2>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          The shortest of the free guides is {FREE_GUIDE.title}: {FREE_GUIDE.pages} pages and a one-day tally sheet.
          Make a mark each time something goes in the trash. By evening you know which swap is
          worth making first.
        </p>
        <Button asChild variant="outline" size="lg" className="mt-7">
          <Link href="/free-guide">See the one-day guide</Link>
        </Button>
      </div>
    </section>
  );
}
