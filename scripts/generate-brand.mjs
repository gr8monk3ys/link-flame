#!/usr/bin/env node
/**
 * generate-brand.mjs: every static brand asset, from one path.
 *
 *   npm run brand:generate        (node scripts/generate-brand.mjs)
 *
 * The mark is the leaf-flame: a square of match red with a leaf whose tip rises
 * into a flame cut out of it (components/brand/Logo.tsx has the
 * rationale). This script is the source of truth for everything under
 * public/brand/, the favicons, app icons and OG image in public/, and
 * docs/brand/lockups.png; the output is committed so the build never runs it.
 *
 * Writes:
 *   public/brand/mark.svg, mark-dark.svg, mark-mono.svg
 *   public/brand/logo-horizontal{,-dark}.svg, logo-stacked{,-dark}.svg
 *     (wordmark converted to outlines with opentype.js — no font reference)
 *   public/icon.svg (the favicon form of the mark)
 *   public/favicon.ico (16+32+48), favicon-16x16.png, favicon-32x32.png
 *   public/apple-touch-icon.png (180), android-chrome-192x192.png,
 *     android-chrome-512x512.png, android-chrome-512x512-maskable.png
 *   public/og.png (1200×630)
 *   docs/brand/lockups.png (a 2x contact sheet for the README and PRs)
 *
 * MARK_PATH must equal the constant in components/brand/Logo.tsx;
 * tests/unit/brand-assets.test.ts fails when the two drift.
 *
 * Output is deterministic: run it twice and `git status` stays clean.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { Resvg } from "@resvg/resvg-js"
import pngToIco from "png-to-ico"

import { TONES, labelArtSvg } from "./lib/label-art.mjs"

// opentype.js ships CJS; createRequire keeps this file plain ESM.
const require = createRequire(import.meta.url)
const opentype = require("opentype.js")

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const PUBLIC = join(ROOT, "public")
const BRAND = join(PUBLIC, "brand")
const DOCS = join(ROOT, "docs", "brand")
const DISPLAY_FONT = join(
  ROOT,
  "node_modules/@fontsource/londrina-solid/files/londrina-solid-latin-900-normal.woff"
)

/* ------------------------------------------------------------------ tokens */

// The label inks. Literal because an SVG file has no CSS variables.
const RED = "#c82419" // hsl(4 78% 44%)
const YELLOW = "#fbc523" // hsl(45 96% 56%)
const WHITE = "#ffffff"
const NIGHT = "#092125" // hsl(189 62% 9%)
const INK = "#0f2229" // hsl(195 45% 11%)
const NIGHT_INK = "#f7f5ed"

/* -------------------------------------------------------------------- mark */

// Plate (first subpath), leaf-flame (second, a hole under evenodd) and the
// midrib slit (third, inside the leaf, so it fills back). Same string as
// Logo.tsx.
const MARK_PATH =
  "M0 0H24V24H0ZM16 2C14.3 6.8 20 10 20 15C20 18.8 16.4 22 12 22C7.6 22 4 18.8 4 15C4 8.8 11 5.2 16 2ZM10.4 20.5C10.4 15 12 10.5 14 7C14.1 10.5 13.5 15 13.5 20.5Z"
const LEAF_PATH = MARK_PATH.slice(MARK_PATH.indexOf("M16"), MARK_PATH.indexOf("M10.4"))
const MARK_UNITS = 24

// Londrina Solid 900: sCapHeight 722 / unitsPerEm 1000.
const CAP_HEIGHT = 0.722
const TRACKING = 0.004

const markPath = (fill) => `<path fill="${fill}" fill-rule="evenodd" d="${MARK_PATH}"/>`

/** The mark alone, viewBox 0 0 24 24. The leaf is transparent. */
function markSvg(fill) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MARK_UNITS} ${MARK_UNITS}">${markPath(fill)}</svg>`
}

/**
 * The mark with the leaf filled (the favicon form). Outside the plate stays
 * transparent, but the leaf is white rather than a hole so the favicon reads
 * the same on a light and a dark tab strip. The slit is part of MARK_PATH, so
 * it is drawn in ink on top of the white leaf.
 */
function faviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MARK_UNITS} ${MARK_UNITS}"><path fill="${WHITE}" d="${LEAF_PATH}"/>${markPath(RED)}</svg>`
}

/** The mark bled to the edges, with `padding` (fraction of the side) around the leaf. No transparency. */
function appIconSvg(padding) {
  const inner = 1 - padding * 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1" fill="${RED}"/><g transform="translate(${padding} ${padding}) scale(${inner / MARK_UNITS})"><path fill="${WHITE}" d="${LEAF_PATH}"/>${markPath(RED)}</g></svg>`
}

/* ---------------------------------------------------------------- wordmark */

async function loadFont(file) {
  const buf = await readFile(file)
  // opentype.parse wants the exact ArrayBuffer slice; Buffer.buffer is the pool.
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
}

/**
 * Serialise an opentype.js Path to SVG path data at two decimals. Not
 * `Path.toPathData`: opentype.js 2.0 memoises its rounding on the float's
 * fractional part and that cache hands back NaN for some sizes.
 */
function pathData(path) {
  const n = (v) => {
    if (!Number.isFinite(v)) throw new Error(`non-finite coordinate in outlined text: ${v}`)
    return String(Math.round(v * 100) / 100)
  }
  let d = ""
  for (const c of path.commands) {
    if (c.type === "M" || c.type === "L") d += `${c.type}${n(c.x)} ${n(c.y)}`
    else if (c.type === "Q") d += `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`
    else if (c.type === "C") d += `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`
    else if (c.type === "Z") d += "Z"
    else throw new Error(`unknown path command ${c.type}`)
  }
  return d
}

/**
 * "Link Flame" as two outlined paths, "Link " and "Flame", at `fontSize` with
 * the baseline at (x, y). Kerning stays on; the split falls on the space so
 * it costs nothing.
 */
function wordmark(font, x, y, fontSize) {
  const opts = { kerning: true, letterSpacing: TRACKING }
  const link = font.getPath("Link ", x, y, fontSize, opts)
  const advance = font.getAdvanceWidth("Link ", fontSize, opts)
  const flame = font.getPath("Flame", x + advance, y, fontSize, opts)
  const a = link.getBoundingBox()
  const b = flame.getBoundingBox()
  return {
    link: pathData(link),
    flame: pathData(flame),
    bbox: { x1: a.x1, y1: Math.min(a.y1, b.y1), x2: b.x2, y2: Math.max(a.y2, b.y2) },
  }
}

/** Any other line of text, outlined: one path, baseline at (x, y). `letterSpacing` is in em. */
function textPath(font, text, x, y, fontSize, letterSpacing = 0) {
  const path = font.getPath(text, x, y, fontSize, { kerning: true, letterSpacing })
  return { d: pathData(path), bbox: path.getBoundingBox() }
}

const r2 = (n) => Math.round(n * 100) / 100

/**
 * A lockup, drawn at mark size M. Horizontal: mark, a gap of M/2 (12px at the
 * component's default 24px), wordmark with cap height M. Stacked: mark above,
 * the same gap, wordmark centred beneath with cap height M/2. The viewBox is
 * tight around the ink.
 */
function lockupSvg(font, { variant, markFill, inkFill, accentFill }) {
  const M = 96
  const GAP = M / 2
  let markX, markY, wm
  if (variant === "horizontal") {
    const fontSize = M / CAP_HEIGHT
    markX = 0
    markY = 0
    wm = wordmark(font, M + GAP, M, fontSize)
  } else {
    const cap = M / 2
    const fontSize = cap / CAP_HEIGHT
    const probe = wordmark(font, 0, 0, fontSize)
    const width = probe.bbox.x2 - probe.bbox.x1
    markX = (width - M) / 2 + probe.bbox.x1
    markY = 0
    wm = wordmark(font, 0, M + GAP + cap, fontSize)
  }
  const x1 = Math.min(markX, wm.bbox.x1)
  const y1 = Math.min(markY, wm.bbox.y1)
  const x2 = Math.max(markX + M, wm.bbox.x2)
  const y2 = Math.max(markY + M, wm.bbox.y2)
  const scale = M / MARK_UNITS
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r2(x1)} ${r2(y1)} ${r2(x2 - x1)} ${r2(y2 - y1)}">` +
    `<title>Link Flame</title>` +
    `<g transform="translate(${r2(markX)} ${r2(markY)}) scale(${r2(scale)})">${markPath(markFill)}</g>` +
    `<path fill="${inkFill}" d="${wm.link}"/>` +
    `<path fill="${accentFill}" d="${wm.flame}"/>` +
    `</svg>`
  )
}

/* ------------------------------------------------------------------ raster */

function png(svg, width, background) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    // Every glyph is outlined, so no system font is ever consulted; this keeps
    // the output identical on any machine.
    font: { loadSystemFonts: false },
    ...(background ? { background } : {}),
  })
  return resvg.render().asPng()
}

const dataUri = (buf) => `data:image/png;base64,${buf.toString("base64")}`

/**
 * public/og.png, 1200 by 630: a matchbox label. Red ground, white keyline, the
 * name in the block lettering, one struck match, and the striker underneath.
 */
function ogSvg(display) {
  const W = 1200
  const H = 630
  const STRIKER = 54
  const INSET = 30
  const X = 92
  const { ground, one, two } = TONES.red
  const link = textPath(display, "Link", X, 322, 212)
  const flame = textPath(display, "Flame", X, 494, 212)
  const line = textPath(display, "Everyday things, minus the plastic", X + 4, 126, 42)
  const art = 500
  if (flame.bbox.x2 > W - INSET - art) throw new Error(`og lettering overflows: ${flame.bbox.x2}`)
  const dots = []
  for (let y = H - STRIKER + 8; y < H; y += 12)
    for (let x = 6; x < W; x += 12) dots.push(`M${x} ${y}h3v3h-3z`)
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="${ground}"/>` +
    `<rect x="${INSET}" y="${INSET}" width="${W - INSET * 2}" height="${H - STRIKER - INSET * 2}" rx="6" fill="none" stroke="${one}" stroke-width="8"/>` +
    `<path fill="${one}" d="${line.d}"/>` +
    `<path fill="${one}" d="${link.d}"/>` +
    `<path fill="${two}" d="${flame.d}"/>` +
    labelArtSvg("match", "red", { x: W - INSET - art, y: 58, width: art }) +
    `<rect y="${H - STRIKER}" width="${W}" height="${STRIKER}" fill="#542f2b"/>` +
    `<path fill="#855047" d="${dots.join("")}"/>` +
    `</svg>`
  )
}

/**
 * docs/brand/lockups.png, a 2x contact sheet: the mark at 16/32/88, the two
 * lockups, by day and by night.
 */
function contactSheet(display) {
  const W = 1200
  const H = 760
  const rows = [
    { y: 0, bg: WHITE, mark: RED, ink: INK, label: "On white: match red #c82419" },
    { y: H / 2, bg: NIGHT, mark: YELLOW, ink: NIGHT_INK, label: "At night: sulphur yellow #fbc523" },
  ]
  const parts = []
  for (const row of rows) {
    parts.push(`<rect y="${row.y}" width="${W}" height="${H / 2}" fill="${row.bg}"/>`)
    let x = 48
    const cy = row.y + 110
    for (const size of [16, 32, 88]) {
      parts.push(
        `<image x="${x}" y="${cy - size / 2}" width="${size}" height="${size}" href="${dataUri(png(markSvg(row.mark), size, row.bg))}"/>`
      )
      x += size + 32
    }
    const lockup = (variant) =>
      lockupSvg(display, { variant, markFill: row.mark, inkFill: row.ink, accentFill: row.mark })
    const hw = 420
    parts.push(
      `<image x="${x + 48}" y="${cy - 32}" width="${hw}" height="64" href="${dataUri(png(lockup("horizontal"), hw * 2, row.bg))}"/>`
    )
    const sw = 200
    parts.push(
      `<image x="${x + 48 + hw + 96}" y="${row.y + 40}" width="${sw}" height="${sw * 1.1}" preserveAspectRatio="xMidYMin" href="${dataUri(png(lockup("stacked"), sw * 2, row.bg))}"/>`
    )
    const label = textPath(display, row.label, 48, row.y + H / 2 - 40, 24)
    parts.push(`<path fill="${row.ink}" opacity="0.6" d="${label.d}"/>`)
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${parts.join("")}</svg>`
  return png(svg, W * 2)
}

/* -------------------------------------------------------------------- main */

async function main() {
  await mkdir(BRAND, { recursive: true })
  await mkdir(DOCS, { recursive: true })
  const display = await loadFont(DISPLAY_FONT)

  const lockup = (variant, night) =>
    lockupSvg(display, {
      variant,
      markFill: night ? YELLOW : RED,
      inkFill: night ? NIGHT_INK : INK,
      accentFill: night ? YELLOW : RED,
    })
  const svgs = {
    "mark.svg": markSvg(RED),
    "mark-dark.svg": markSvg(YELLOW),
    "mark-mono.svg": markSvg("#000"),
    "logo-horizontal.svg": lockup("horizontal", false),
    "logo-horizontal-dark.svg": lockup("horizontal", true),
    "logo-stacked.svg": lockup("stacked", false),
    "logo-stacked-dark.svg": lockup("stacked", true),
  }
  for (const [name, svg] of Object.entries(svgs)) {
    await writeFile(join(BRAND, name), `${svg}\n`)
  }

  const favicon = faviconSvg()
  await writeFile(join(PUBLIC, "icon.svg"), `${favicon}\n`)

  const pngs = {
    "favicon-16x16.png": png(favicon, 16),
    "favicon-32x32.png": png(favicon, 32),
    "apple-touch-icon.png": png(appIconSvg(0.04), 180),
    "android-chrome-192x192.png": png(appIconSvg(0.04), 192),
    "android-chrome-512x512.png": png(appIconSvg(0.04), 512),
    // The maskable safe zone is a circle of 80% diameter; this keeps the leaf inside it.
    "android-chrome-512x512-maskable.png": png(appIconSvg(0.16), 512),
    "og.png": png(ogSvg(display), 1200),
  }
  for (const [name, buf] of Object.entries(pngs)) {
    await writeFile(join(PUBLIC, name), buf)
  }
  await writeFile(
    join(PUBLIC, "favicon.ico"),
    await pngToIco([png(favicon, 16), png(favicon, 32), png(favicon, 48)])
  )

  await writeFile(join(DOCS, "lockups.png"), contactSheet(display))

  console.log(
    `brand: ${Object.keys(svgs).length} SVGs in public/brand, icon.svg + ${Object.keys(pngs).length} PNGs + favicon.ico in public, docs/brand/lockups.png`
  )
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
