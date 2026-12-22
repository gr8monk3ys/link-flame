import Link from "next/link";

import { Matchbox } from "@/components/matchbox/Matchbox";
import { Button } from "@/components/ui/button";
import { GUIDES } from "@/config/guides";
import { SWAPS } from "@/config/swaps";

/**
 * The open box: what the site is, what is in it, and the two ways in. All
 * type and drawing, so the largest thing on the page arrives with the HTML.
 */
export default function HeroSection() {
  return (
    <section className="bleed tone-yellow -mt-8 overflow-hidden">
      <div className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-20">
        <div>
          <h1 className="text-[clamp(3.6rem,8.6vw,7.25rem)] leading-[0.86]">
            One swap at a time.
          </h1>
          <p className="mt-6 max-w-[34rem] text-xl leading-normal">
            Free PDF guides that help you find what your home throws away most,
            and replace it with something that lasts. Plus {SWAPS.length} reusables
            from other brands, checked: what is proven, and what is not.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/guides">Get the free guides</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/swaps">See the checked swaps</Link>
            </Button>
          </div>
        </div>

        <Matchbox
          art="match"
          tone="red"
          title="Safety swaps"
          bottom={`Contents: ${GUIDES.length + 1} free guides, ${SWAPS.length} checked swaps`}
          open={27}
        />
      </div>
    </section>
  );
}
