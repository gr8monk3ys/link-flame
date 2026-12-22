import localFont from "next/font/local"

// Two voices, self-hosted from the @fontsource packages so the build never
// fetches a font. Londrina Solid is the block-print lettering on the labels
// and headings; Familjen Grotesk is everything you read. See DESIGN.md.
// tests/unit/fonts.test.ts checks the files exist and that nothing under app/,
// components/, lib/ or hooks/ loads a font from Google.
//
// next/font can only adjust Arial, which Android and most Linux machines do
// not have. The "Stand-in" faces in styles/globals.css are fonts those
// machines do have, scaled to take the same space, so nothing moves when the
// real font arrives.

export const fontDisplay = localFont({
  src: "../node_modules/@fontsource/londrina-solid/files/londrina-solid-latin-900-normal.woff2",
  weight: "900",
  style: "normal",
  display: "swap",
  // The hero heading is the largest thing on most pages.
  preload: true,
  variable: "--font-display",
  adjustFontFallback: false,
  fallback: ["Display Stand-in", "Impact", "sans-serif"],
})

export const fontBody = localFont({
  src: "../node_modules/@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  preload: true,
  variable: "--font-body",
  adjustFontFallback: false,
  fallback: ["Body Stand-in", "ui-sans-serif", "system-ui", "sans-serif"],
})
