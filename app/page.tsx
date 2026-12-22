import HeroSection from "@/components/home/HeroSection";
import FreeGuideSection from "@/components/home/FreeGuideSection";
import SwapsSection from "@/components/home/SwapsSection";
import { ImpactBand } from "@/components/home/ImpactBand";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { GuidesSection } from "@/components/home/GuidesSection";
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
  title: { absolute: 'Link Flame | Free Low-Waste Guides and Checked Product Swaps' },
  description:
    'Link Flame gives away PDF guides for wasting less at home, plus checked swaps: reusable products with what is proven and what is not.',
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

      <GuidesSection />

      {/* Nothing while nothing is for sale. */}
      <Suspense fallback={null}>
        <FeaturedProducts />
      </Suspense>

      <SwapsSection />

      <FreeGuideSection />

      <QuizCTA />

      {/* Catalogue impact, summed from per-product measurements */}
      <Suspense fallback={null}>
        <ImpactBand />
      </Suspense>

      {/* DemoVideoSection is out until the video is recorded again: its
          narration gives prices for the guides. */}
    </div>
  );
}
