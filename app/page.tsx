import HeroSection from "@/components/home/HeroSection";
import FreeGuideSection from "@/components/home/FreeGuideSection";
import DemoVideoSection from "@/components/home/DemoVideoSection";
import SwapsSection from "@/components/home/SwapsSection";
import { ImpactBand } from "@/components/home/ImpactBand";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { QuizCTA } from "@/components/quiz/QuizCTA";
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
    // No wrapper spacing: every section below owns its own vertical padding.
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd()).replace(/</g, '\\u003c') }}
      />
      <HeroSection />

      <Suspense fallback={<FeaturedProductsLoading />}>
        <FeaturedProducts />
      </Suspense>

      <SwapsSection />

      <FreeGuideSection />

      <QuizCTA />

      {/* Catalogue impact, summed from per-product measurements */}
      <Suspense fallback={null}>
        <ImpactBand />
      </Suspense>

      <DemoVideoSection />
    </div>
  );
}

function FeaturedProductsLoading() {
  return (
    <div className="py-16 lg:py-24" aria-hidden="true">
      <div className="mb-10 h-20 w-72 max-w-full animate-pulse rounded-md bg-muted" />
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="animate-pulse space-y-4">
            <div className="aspect-3/2 rounded-md bg-muted" />
            <div className="h-6 w-3/4 rounded-md bg-muted" />
            <div className="h-5 rounded-md bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
