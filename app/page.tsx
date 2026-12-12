import HeroSection from "@/components/home/HeroSection";
import CTASection from "@/components/home/CTASection";
import FreeGuideSection from "@/components/home/FreeGuideSection";
import DemoVideoSection from "@/components/home/DemoVideoSection";
import { ImpactBand } from "@/components/home/ImpactBand";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { QuizCTA } from "@/components/quiz/QuizCTA";
import { SustainabilityCommitment } from "@/components/sustainability/SustainabilityCommitment";
import { Suspense } from "react";
import type { Metadata } from "next";
import { homeJsonLd } from "@/lib/structured-data";

// Prerendered and revalidated hourly, so the CDN serves the landing page
// without waiting on a serverless cold start (4.3 s TTFB was measured). The
// data sections below catch their own errors, so a build without a reachable
// database still ships a page; the next revalidation fills them in.
export const revalidate = 3600;

export const metadata: Metadata = {
  // absolute: the root template appends "- Link Flame" to child titles,
  // which would brand the homepage twice
  title: { absolute: 'Link Flame | Low-Waste Guides and Checked Product Swaps' },
  description:
    'Link Flame makes practical PDF guides for wasting less at home, plus checked swaps: reusable products with what is proven and what is not.',
  alternates: { canonical: '/' },
};

export default function IndexPage() {
  return (
    // No wrapper spacing: every section below owns its own vertical padding
    // (py-12 through py-28). Adding space-y here stacked on top of that and
    // pushed adjacent sections ~288px apart.
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd()).replace(/</g, '\\u003c') }}
      />
      <HeroSection />

      {/* The narrated demo, right under the hero */}
      <DemoVideoSection />

      {/* Trust / value props (inspired by leading eco-stores) */}
      <SustainabilityCommitment variant="compact" />

      {/* Featured Products from the store */}
      <Suspense fallback={<FeaturedProductsLoading />}>
        <FeaturedProducts />
      </Suspense>

      {/* The free tally-sheet guide: the one thing a new visitor can take without paying */}
      <FreeGuideSection />

      {/* Catalogue impact, summed from per-product measurements */}
      <Suspense fallback={null}>
        <ImpactBand />
      </Suspense>

      {/* Product Quiz CTA Banner */}
      <QuizCTA variant="banner" />

      <CTASection />
    </div>
  );
}

function FeaturedProductsLoading() {
  return (
    <section className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <div className="mx-auto h-10 w-64 animate-pulse rounded bg-muted" />
          <div className="mx-auto mt-4 h-6 w-96 max-w-full animate-pulse rounded bg-muted" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse overflow-hidden rounded-xl border bg-card">
              <div className="aspect-square bg-muted" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-3/4 rounded bg-muted" />
                <div className="h-4 w-1/2 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
