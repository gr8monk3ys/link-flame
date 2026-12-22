/**
 * Every text/ground pair must clear WCAG AA (4.5:1) by day, by night and inside
 * each printed tone, measured from the HSL triplets in styles/globals.css rather than
 * trusted from DESIGN.md. The e2e contrast audit (tests/e2e/contrast.spec.ts)
 * measures the rendered pages; this one fails before a build exists.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

const CSS = readFileSync(join(process.cwd(), "styles/globals.css"), "utf8")

function block(selector: string): Record<string, string> {
  const m = CSS.match(new RegExp(`\\n\\s*${selector.replace(".", "\\.")}\\s*\\{([^}]+)\\}`))
  if (!m) throw new Error(`no ${selector} block`)
  const out: Record<string, string> = {}
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^\s*(--[\w-]+):\s*([^;]+);/)
    if (kv) out[kv[1]] = kv[2].trim()
  }
  return out
}

function hslToRgb(triplet: string): [number, number, number] {
  const [h, s, l] = triplet.replace(/%/g, "").split(/\s+/).map(Number)
  const S = s / 100
  const L = l / 100
  const k = (n: number) => (n + h / 30) % 12
  const a = S * Math.min(L, 1 - L)
  const f = (n: number) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255)) as [number, number, number]
}

const lum = ([r, g, b]: [number, number, number]) => {
  const c = [r, g, b].map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

const contrast = (a: string, b: string) => {
  const [l1, l2] = [lum(hslToRgb(a)), lum(hslToRgb(b))].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

const hex = (triplet: string) =>
  `#${hslToRgb(triplet)
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")}`

const PAIRS: Array<[string, string, number]> = [
  ["--foreground", "--background", 4.5],
  ["--foreground", "--card", 4.5],
  ["--foreground", "--muted", 4.5],
  ["--foreground", "--accent", 4.5],
  ["--card-foreground", "--card", 4.5],
  ["--popover-foreground", "--popover", 4.5],
  ["--accent-foreground", "--accent", 4.5],
  // Supporting text on every ground.
  ["--muted-foreground", "--background", 4.5],
  ["--muted-foreground", "--card", 4.5],
  ["--muted-foreground", "--muted", 4.5],
  ["--muted-foreground", "--accent", 4.5],
  // The primary ink as text on every ground.
  ["--primary", "--background", 4.5],
  ["--primary", "--card", 4.5],
  ["--primary", "--muted", 4.5],
  ["--primary", "--accent", 4.5],
  // Text on the two fills.
  ["--primary-foreground", "--primary", 4.5],
  ["--secondary-foreground", "--secondary", 4.5],
  // Status as text on the page, and text on a status fill.
  ["--destructive", "--background", 4.5],
  ["--destructive", "--card", 4.5],
  ["--destructive-foreground", "--destructive", 4.5],
  ["--success", "--background", 4.5],
  ["--success-foreground", "--success", 4.5],
  ["--warning", "--background", 4.5],
  ["--warning-foreground", "--warning", 4.5],
  ["--info", "--background", 4.5],
  ["--info-foreground", "--info", 4.5],
  ["--ring", "--background", 3], // the focus outline sits on the page, 3:1 is the non-text floor
  ["--border", "--background", 1.15], // a rule only has to be visible
]

for (const [theme, selector] of [
  ["light", ":root"],
  ["dark", ".dark"],
] as const) {
  describe(`${theme} tokens`, () => {
    const t = { ...block(":root"), ...(theme === "dark" ? block(".dark") : {}) }
    for (const [fg, bg, floor] of PAIRS) {
      it(`${fg} on ${bg} ≥ ${floor}:1`, () => {
        expect(t[fg]).toBeDefined()
        expect(t[bg]).toBeDefined()
        expect(contrast(t[fg].split("/")[0], t[bg].split("/")[0])).toBeGreaterThanOrEqual(floor)
      })
    }
  })
}

// Inside a printed panel the same class names have to stay legible.
const TONE_PAIRS: Array<[string, string, number]> = [
  ["--foreground", "--background", 4.5],
  ["--foreground", "--muted", 4.5],
  ["--card-foreground", "--card", 4.5],
  ["--accent-foreground", "--accent", 4.5],
  ["--muted-foreground", "--background", 4.5],
  ["--muted-foreground", "--muted", 4.5],
  ["--primary", "--background", 4.5],
  ["--primary-foreground", "--primary", 4.5],
  ["--ring", "--background", 3],
  ["--input", "--background", 3], // a field's edge is a control boundary
  ["--art-1", "--background", 3], // the drawing's main ink
]

for (const tone of ["red", "yellow", "teal", "white"]) {
  describe(`${tone} panel`, () => {
    const t = block(`.tone-${tone}`)
    for (const [fg, bg, floor] of TONE_PAIRS) {
      it(`${fg} on ${bg} ≥ ${floor}:1`, () => {
        expect(t[fg]).toBeDefined()
        expect(t[bg]).toBeDefined()
        expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(floor)
      })
    }
  })
}

describe("the label inks", () => {
  it("are the ones DESIGN.md, the icons and the share image use", () => {
    const root = block(":root")
    expect(hex(root["--match"])).toBe("#c82419")
    expect(hex(root["--sulphur"])).toBe("#fbc523")
    expect(hex(root["--safety"])).toBe("#0c565f")
    expect(hex(root["--ink"])).toBe("#0f2229")
    expect(hex(block(".dark")["--background"])).toBe("#092125")
  })

  it("do not change at night, because print does not invert", () => {
    for (const ink of ["--match", "--sulphur", "--safety", "--ink"]) {
      expect(block(".dark")[ink]).toBeUndefined()
    }
  })

  it("the scrim is dark in both themes, never --foreground", () => {
    expect(Number(block(":root")["--scrim"].split(" ")[2].replace("%", ""))).toBeLessThan(10)
    expect(block(".dark")["--scrim"]).toBeUndefined()
  })

  it("keeps earlier designs' tokens and classes gone", () => {
    for (const name of ["--shadow-warm", "--shadow-warm-sm", "--shadow-warm-md", "--shadow-warm-lg"]) {
      expect(CSS).not.toContain(`${name}:`)
    }
    // Honey amber (the old --accent) and the old forest primary.
    expect(CSS).not.toContain("38 80% 55%")
    expect(CSS).not.toContain("152 45% 30%")
    for (const cls of [
      ".hover-card-effect",
      ".modern-button",
      ".glass-effect",
      ".shimmer",
      ".floating",
      ".fade-in",
      ".slide-up",
      ".scale-animation",
      ".card-flip",
      ".hero-section",
      ".content-section",
      ".testimonial-card",
      ".animated-underline",
      ".text-gradient",
    ]) {
      expect(CSS).not.toContain(`${cls} `)
      expect(CSS).not.toContain(`${cls}{`)
    }
  })

  it("content never animates itself in", () => {
    for (const name of ["fadeIn", "slideUp", "scale", "shimmer", "floating"]) {
      expect(CSS).not.toContain(`@keyframes ${name}`)
    }
  })

  it("keeps the Tailwind v4 compatibility pieces the tree still needs", () => {
    expect(CSS).not.toContain("tailwind-v3-palette")
    expect(CSS).not.toContain("tw-animate-css")
    expect(CSS).toContain("@utility space-x-*")
    expect(CSS).toContain("@utility space-y-*")
    expect(CSS).toContain("@utility container")
    expect(CSS).toMatch(/border-color: hsl\(var\(--border\)\)/)
  })

  it("has two voices, and no serif", () => {
    for (const v of ["--font-display", "--font-body", "--font-sans"]) {
      expect(CSS).toContain(`${v}: var(`)
    }
    expect(CSS).not.toContain("--font-serif")
  })

  it("keeps every corner cut like card, 6px at most", () => {
    const steps = [...CSS.matchAll(/--radius-(?:sm|md|lg|xl|2xl|3xl|4xl): ([\d.]+)rem;/g)]
    expect(steps).toHaveLength(7)
    for (const [, rem] of steps) expect(Number(rem)).toBeLessThanOrEqual(0.375)
  })
})
