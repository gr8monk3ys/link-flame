#!/usr/bin/env node
/* global console, process */
/**
 * check-design-system.mjs: make DESIGN.md fail the build the way TypeScript does.
 *
 * DESIGN.md (the matchbox labels) has rules a machine can check: no raw palette
 * hue, no shadow, no gradient, no blur, no entrance animation, no all-caps.
 * They are checked here over app/, components/, lib/ and hooks/ `*.tsx`, with
 * no dependencies and in one pass.
 *
 *   node scripts/check-design-system.mjs          human-readable report
 *   node scripts/check-design-system.mjs --json   machine output
 *
 * Exit 0 when clean, 1 when any rule fires. The ratchet that counted the old
 * system's class names down reached zero and is gone.
 */
import { readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const SCAN_DIRS = ["app", "components", "lib", "hooks"]

/* ------------------------------------------------------------------ policy */

/** Every Tailwind hue is off-system: colour goes through the tokens and tones. */
const PALETTE_FAMILIES = [
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "slate",
  "gray",
  "zinc",
  "neutral",
  "stone",
  "violet",
  "purple",
  "indigo",
  "blue",
  "sky",
  "cyan",
  "teal",
  "fuchsia",
  "pink",
  "rose",
]
const PALETTE_PREFIXES =
  "bg|text|border|from|to|via|ring|shadow|placeholder|divide|outline|fill|stroke|decoration|accent|caret"

const paletteRe = (families) =>
  new RegExp(`\\b(?:${PALETTE_PREFIXES})-(?:${families.join("|")})-[0-9]{2,3}\\b`, "g")

/**
 * Documented exemptions. One entry per exemption, one line saying WHY it is
 * data (or a sanctioned singleton) rather than styling. Changing what is
 * allowed is a one-line edit here — never a change to a rule's regex.
 *
 *   rule   which rule the exemption applies to
 *   file   repo-relative path, forward slashes
 *   block  optional: only inside this named declaration (`const NAME = ...`)
 *   lines  optional: only these 1-based line numbers
 *   limit  optional: exempt at most this many hits
 */
const ALLOWLIST = [
  {
    rule: "palette",
    file: "components/ui/tailwind-indicator.tsx",
    // Dev-only breakpoint badge; returns null in production, never ships to a user.
    why: "dev-only breakpoint indicator, returns null in production",
  },
]

const RULES = {
  palette: {
    title: "Raw Tailwind palette colour",
    doc: "DESIGN.md, Colour: use a token, or put a tone-red / tone-yellow / tone-teal / tone-white class around the block.",
  },
  shadow: {
    title: "Shadow",
    doc: "DESIGN.md, Shape and depth: a rule, a 2px edge or overlay-scrim separates things. Nothing lifts.",
  },
  gradient: {
    title: "Gradient",
    doc: "DESIGN.md, Colour: print is flat.",
  },
  blur: {
    title: "backdrop-blur",
    doc: "DESIGN.md, Shape and depth: an opaque surface, or overlay-scrim for a dialog.",
  },
  display: {
    title: "Display lettering outside a heading",
    doc: 'DESIGN.md, Type: Londrina Solid is for headings, box lettering and prices. Mark a deliberate exception with data-voice="display".',
  },
  "tiny-font": {
    title: "Literal font size below 12px",
    doc: "DESIGN.md, Type: use `meta` or `text-sm`.",
  },
  entrance: {
    title: "Content animates itself in",
    doc: "DESIGN.md, Motion: a box's tray, a colour under the cursor and a loading indicator are the only things that move.",
  },
  caps: {
    title: "All-caps or letterspaced text",
    doc: "DESIGN.md, Type: sentence case, and no kicker above a heading.",
  },
}

/* ------------------------------------------------------------------- files */

function walk(dir, out = []) {
  let entries
  try {
    entries = readdirSync(dir)
  } catch {
    return out
  }
  for (const entry of entries) {
    if (entry === "node_modules" || entry === ".next" || entry.startsWith(".")) continue
    const full = join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) walk(full, out)
    else if (entry.endsWith(".tsx")) out.push(full)
  }
  return out
}

const cache = new Map()
function read(absPath) {
  let hit = cache.get(absPath)
  if (!hit) {
    const text = readFileSync(absPath, "utf8")
    hit = { text, lines: text.split("\n") }
    cache.set(absPath, hit)
  }
  return hit
}

// Forward slashes on every platform: ALLOWLIST entries are written with "/",
// and on Windows `relative()` returns "\".
const rel = (absPath) => relative(ROOT, absPath).split("\\").join("/")

/* --------------------------------------------------------------- allowlist */

/**
 * Line range [start, end] of `const NAME = ...` / `function NAME(...)`, found by
 * bracket matching. For a `const` the count starts at the `=` so a multi-line
 * type annotation does not close the block early; for a `function` it starts
 * at the declaration line, so the parameter list balances out.
 */
function blockRange(lines, name) {
  const head = new RegExp(
    `^\\s*(?:export\\s+)?(?:async\\s+)?(?:const|let|var|function)\\s+${name}\\b`
  )
  const start = lines.findIndex((line) => head.test(line))
  if (start === -1) return null
  const isBinding = /^\s*(?:export\s+)?(?:const|let|var)\b/.test(lines[start])

  let depth = 0
  let counting = !isBinding
  for (let i = start; i < lines.length; i++) {
    const line = lines[i]
    for (let c = 0; c < line.length; c++) {
      const ch = line[c]
      if (!counting) {
        if (
          ch === "=" &&
          !"=><!".includes(line[c + 1] ?? "") &&
          !"=><!".includes(line[c - 1] ?? "")
        )
          counting = true
        continue
      }
      if (ch === "{" || ch === "(" || ch === "[") depth++
      else if (ch === "}" || ch === ")" || ch === "]") depth--
    }
    if (counting && depth <= 0 && i > start) return [start + 1, i + 1]
    if (counting && depth <= 0 && i === start && /[)}\]]/.test(line)) return [start + 1, i + 1]
  }
  return [start + 1, lines.length]
}

const rangeCache = new Map()
const used = new Map()

function take(entry) {
  const count = (used.get(entry) ?? 0) + 1
  used.set(entry, count)
  if (entry.limit === undefined) return entry
  return count <= entry.limit ? entry : null
}

function isAllowed(rule, file, line, lines) {
  for (const entry of ALLOWLIST) {
    if (entry.rule !== rule || entry.file !== file) continue
    if (entry.lines) {
      if (entry.lines.includes(line)) return take(entry)
      continue
    }
    if (entry.block) {
      const key = `${file}::${entry.block}`
      if (!rangeCache.has(key)) rangeCache.set(key, blockRange(lines, entry.block))
      const range = rangeCache.get(key)
      if (range && line >= range[0] && line <= range[1]) return take(entry)
      continue
    }
    return take(entry)
  }
  return null
}

/* ------------------------------------------------------------------- utils */

function* matchLines(lines, regex) {
  for (let i = 0; i < lines.length; i++) {
    regex.lastIndex = 0
    let m
    while ((m = regex.exec(lines[i])) !== null) {
      yield { line: i + 1, match: m[0], text: lines[i] }
      if (m[0] === "") regex.lastIndex++
    }
  }
}

const snippet = (text) => text.trim().replace(/\s+/g, " ").slice(0, 118)

/* ------------------------------------------------------------------- rules */

const violations = []
function report(rule, file, line, text) {
  violations.push({ rule, file, line, snippet: snippet(text) })
}

const files = SCAN_DIRS.flatMap((dir) => walk(join(ROOT, dir)))

function scan(rule, re, { transform } = {}) {
  for (const abs of files) {
    const file = rel(abs)
    const { lines } = read(abs)
    for (const hit of matchLines(lines, re)) {
      const keep = transform ? transform(hit) : hit.match
      if (!keep) continue
      if (isAllowed(rule, file, hit.line, lines)) continue
      report(rule, file, hit.line, `${keep}  —  ${hit.text}`)
    }
  }
}

scan("palette", paletteRe(PALETTE_FAMILIES))

scan(
  "shadow",
  /(?<![\w-])(?:[\w-]+:)*shadow-(?:2xs|xs|sm|md|lg|xl|2xl|warm(?:-\w+)?|\[[^\]]*\])(?![\w-])/g
)

// Utilities, and raw CSS functions in markup.
scan(
  "gradient",
  /(?<![\w-])(?:[\w-]+:)*(?:bg-linear-|bg-radial|bg-conic)[\w-]*|(?:linear|radial|conic)-gradient\(/g
)

scan("blur", /(?<![\w-])(?:[\w-]+:)*backdrop-blur(?:-[\w]+)?(?![\w-])/g)

// `font-display` on anything that is not a heading.
scan("display", /<([A-Za-z][\w.]*)\b[^>]*\bfont-display\b/g, {
  transform(hit) {
    const tag = hit.match.match(/^<([A-Za-z][\w.]*)/)[1]
    // h1 to h6, and the Radix *Title primitives, which render headings.
    if (/^h[1-6]$/.test(tag) || /Title$/.test(tag)) return null
    if (/data-voice=["']display["']/.test(hit.text)) return null
    return `<${tag}> font-display`
  },
})
scan("display", /(?<![\w-])(?:[\w-]+:)*font-serif(?![\w-])/g)

scan("tiny-font", /text-\[([0-9]+(?:\.[0-9]+)?)px\]/g, {
  transform(hit) {
    return Number(hit.match.match(/([0-9.]+)px/)[1]) < 12 ? hit.match : null
  },
})

// framer-motion mount reveals, custom keyframes, and tw-animate-css names.
scan("entrance", /initial=\{\{\s*opacity:\s*0/g)
scan(
  "entrance",
  /(?<![\w-])(?:[\w-]+:)*(?:animate-in|fade-in(?:-\d+)?|slide-in-from-[\w-]+|animate-\[(?:fadeIn|slideUp|scale|shimmer|floating)[^\]]*\])(?![\w-])/g
)

// `first-letter:uppercase` is sentence case, so it passes.
scan("caps", /(?<![\w-:])(?!first-letter:)(?:[\w-]+:)*(?:uppercase(?!["']?\s*$)|tracking-wide(?:r|st)?|tracking-\[0?\.[\w.]+\])(?![\w-])/g)

/* ------------------------------------------------------------------ output */

const order = Object.keys(RULES)
violations.sort(
  (a, b) =>
    order.indexOf(a.rule) - order.indexOf(b.rule) || a.file.localeCompare(b.file) || a.line - b.line
)

if (process.argv.includes("--json")) {
  const byRule = Object.fromEntries(
    order.map((r) => [r, violations.filter((v) => v.rule === r).length])
  )
  process.stdout.write(
    `${JSON.stringify(
      {
        ok: violations.length === 0,
        filesScanned: files.length,
        total: violations.length,
        rules: order,
        byRule,
        violations,
        allowlist: ALLOWLIST.map((entry) => ({
          rule: entry.rule,
          file: entry.file,
          block: entry.block,
          lines: entry.lines,
          limit: entry.limit,
          why: entry.why,
          applied: used.get(entry) ?? 0,
        })),
      },
      null,
      2
    )}\n`
  )
  process.exit(violations.length === 0 ? 0 : 1)
}

if (violations.length === 0) {
  console.log(`design-system: OK — ${files.length} .tsx files, 0 violations`)
  process.exit(0)
}

console.log("")
console.log(`design-system: ${violations.length} violation(s) across ${files.length} .tsx files`)
for (const rule of order) {
  const hits = violations.filter((v) => v.rule === rule)
  if (hits.length === 0) continue
  console.log("")
  console.log(`── ${RULES[rule].title}  (${hits.length})`)
  for (const hit of hits) console.log(`   ${hit.file}${hit.line ? `:${hit.line}` : ""}  ${hit.snippet}`)
  console.log(`   → ${RULES[rule].doc}`)
}
console.log("")
console.log("Summary:")
for (const rule of order) {
  const count = violations.filter((v) => v.rule === rule).length
  console.log(`   ${String(count).padStart(3)}  ${rule}`)
}
console.log(`   ${String(violations.length).padStart(3)}  total`)
console.log("")
console.log(
  `Genuine data belongs in ALLOWLIST at the top of ${rel(
    fileURLToPath(import.meta.url)
  )}: one entry, one reason.`
)
process.exit(1)
