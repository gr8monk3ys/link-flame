/**
 * The matchbox drawings, for the scripts that make static images.
 *
 * They live once, as JSX, in components/matchbox/LabelArt.tsx. This compiles
 * that file with the TypeScript already in the repo and prints one drawing as
 * SVG markup with the label's inks written in.
 */
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const require = createRequire(import.meta.url)
const ts = require("typescript")
const { createElement } = require("react")
const { renderToStaticMarkup } = require("react-dom/server")

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..")

const { outputText } = ts.transpileModule(
  readFileSync(join(ROOT, "components/matchbox/LabelArt.tsx"), "utf8"),
  {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }
)
const compiled = {}
new Function("require", "exports", outputText)(require, compiled)

/** Ground and two inks per tone, the same values as `.tone-*` in styles/globals.css. */
export const TONES = {
  red: { ground: "#c82419", one: "#ffffff", two: "#fbc523" },
  yellow: { ground: "#fbc523", one: "#0f2229", two: "#c82419" },
  teal: { ground: "#0c565f", one: "#ffffff", two: "#fbc523" },
  white: { ground: "#ffffff", one: "#c82419", two: "#0c565f" },
}

/** One drawing as an <svg> string, `size` px wide (its viewBox is 120 by 100). */
export function labelArtSvg(name, tone, { x = 0, y = 0, width = 120 } = {}) {
  const { ground, one, two } = TONES[tone]
  return renderToStaticMarkup(
    createElement(compiled.LabelArt, { name, x, y, width, height: (width * 100) / 120 })
  )
    .replaceAll("hsl(var(--art-1))", one)
    .replaceAll("hsl(var(--art-2))", two)
    .replaceAll("hsl(var(--background))", ground)
}
