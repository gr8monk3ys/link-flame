/**
 * Fonts are self-hosted and never fetched at build time. next/font/local reads
 * the files from node_modules/@fontsource*, so the check is that each
 * referenced file exists and that nothing under app/, components/, lib/ or
 * hooks/ imports next/font/google.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

const ROOT = process.cwd()
const FONTS_TS = readFileSync(join(ROOT, "lib/fonts.ts"), "utf8")
const LAYOUT = readFileSync(join(ROOT, "app/layout.tsx"), "utf8")

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    if (n === "__tests__" || n === "node_modules") return []
    return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(n) ? [p] : []
  })
}

describe("self-hosted fonts", () => {
  it("references woff2 files that exist on disk", () => {
    const srcs = [...FONTS_TS.matchAll(/(?:src|path):\s*"([^"]+\.woff2)"/g)].map((m) => m[1])
    expect(srcs).toHaveLength(2)
    for (const src of srcs) {
      expect({ src, exists: existsSync(join(ROOT, "lib", src)) }).toEqual({ src, exists: true })
    }
  })

  it("exposes the two voices as CSS variables", () => {
    for (const v of ["--font-display", "--font-body"]) {
      expect(FONTS_TS).toContain(`variable: "${v}"`)
    }
  })

  it("preloads both, because the first heading and the first line use them", () => {
    expect(FONTS_TS.match(/preload: true/g)).toHaveLength(2)
    expect(FONTS_TS.match(/display: "swap"/g)).toHaveLength(2)
  })

  it("names a stand-in the stylesheet declares, sized like the real font", () => {
    const css = readFileSync(join(ROOT, "styles/globals.css"), "utf8")
    for (const name of ["Display Stand-in", "Body Stand-in"]) {
      expect(FONTS_TS).toContain(`"${name}"`)
      expect(css).toMatch(new RegExp(`font-family: "${name}";[^}]*size-adjust:`))
    }
  })

  it("applies both variables on <html>", () => {
    for (const v of ["fontDisplay.variable", "fontBody.variable"]) {
      expect(LAYOUT).toContain(v)
    }
  })

  it("never imports next/font/google anywhere under app/, components/, lib/ or hooks/", () => {
    const offenders = ["app", "components", "lib", "hooks"]
      .flatMap((dir) => walk(join(ROOT, dir)))
      .filter((f) => readFileSync(f, "utf8").includes("next/font/google"))
      .map((f) => f.replace(ROOT, "").replace(/\\/g, "/"))
    expect(offenders).toEqual([])
  })

  it("declares no font from an earlier design", () => {
    expect(FONTS_TS).not.toMatch(/(?:Inter|Lora|Fraunces|Instrument|Plex)/i)
  })
})
