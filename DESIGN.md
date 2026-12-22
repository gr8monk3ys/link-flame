---
name: Link Flame
description: Matchbox labels. Every guide is a box of matches with a two-ink printed label; the site is set in the same red, yellow, teal and white.
colors:
  match: "#c82419"
  sulphur: "#fbc523"
  safety: "#0c565f"
  ink: "#0f2229"
  white: "#ffffff"
  muted-ground: "#ebf4f4"
  ink-muted: "#475f66"
  rule: "#c2d1d5"
  night: "#092125"
  night-card: "#0e2b2f"
  night-ink: "#f7f5ed"
typography:
  display:
    fontFamily: "Londrina Solid, Impact, sans-serif"
    fontWeight: 900
    lineHeight: 0.96
  body:
    fontFamily: "Familjen Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    lineHeight: 1.6
rounded:
  small: "2px"
  medium: "4px"
  large: "6px"
---

# Design system: Link Flame

## The idea

The shop is called Link Flame and it sells small PDF guides that start one
change each. So a guide is a box of matches. Matchbox labels are the source:
cheap two-ink printing, one bold picture, fat lettering, a keyline just inside
the edge, a rough brown striker down one side. They were made to be recognised
across a counter, and they were funny more often than they were tasteful.

That gives the site its three jobs:

1. **Show the thing.** A guide has no photograph, so it gets a box with its own
   label. Goods get their photograph.
2. **Say what is true.** The copy claims only what the shop can show. No made-up
   counts, no reviews nobody wrote, no "trusted by".
3. **Get out of the way.** Between the labels the page is white paper, ink and
   large plain type.

What it refuses to look like: a wellness brand (sage, cream, serif, leaf icon),
a tech dashboard (cards of one radius, tinted icon squares, mono labels), or a
"sustainable" stock-photo site.

## Colour

| Token | Day | Night | Job |
|---|---|---|---|
| `match` | `4 78% 44%` | same | the red ink: labels, `primary` by day |
| `sulphur` | `45 96% 56%` | same | the yellow ink: labels, `primary` by night, hover, selection |
| `safety` | `187 78% 21%` | same | the teal ink: labels, footer, announcement bar |
| `ink` | `195 45% 11%` | same | type by day |
| `background` | white | dark teal `189 62% 9%` | the page |
| `muted` | `187 28% 94%` | `189 44% 17%` | skeletons, progress troughs, a quiet block |
| `muted-foreground` | `195 18% 34%` | `187 16% 74%` | supporting text, never below 4.5:1 |
| `border` | `192 18% 80%` | `189 30% 27%` | thin rules between rows |
| `success` `warning` `destructive` `info` | | | status text and nothing else |

**The Two Inks Rule.** A printed panel uses its ground and two inks. Use the
tone classes, `tone-red`, `tone-yellow`, `tone-teal` and `tone-white`. Each one
swaps every token for what is inside it, so an ordinary `Button` or
`text-muted-foreground` inside a yellow band is already right. Do not set
`bg-sulphur` and then fix the text by hand.

**The One Band Rule.** A page gets one, at most two, full-width bands of colour
(`bleed tone-…`). The rest is white. Two bands never touch.

**Colour carries meaning on evidence.** On a swap, teal is "what we could
confirm" and yellow is "what is not proven".

**No raw palette.** `green-600`, `amber-50` and friends fail the build. So do
gradients.

Night is teal, not black. The label colours do not change at night, because
print does not invert.

## Type

- **Londrina Solid 900** for `h1`, `h2`, `h3`, the type-scale utilities, box
  lettering, prices and the wordmark. It is narrow, so it is set large and
  never below 1.25rem.
- **Familjen Grotesk** for everything you read, press or fill in. 17px body.
- The base layer already styles `h1` to `h6`. A heading needs no class unless
  its size is unusual: `text-display`, `text-page-title`, `text-section-title`,
  `text-card-title`.
- `font-display` on anything that is not a heading needs `data-voice="display"`,
  which says the exception is on purpose (a price, a big number).
- Sentence case everywhere. No all-caps labels, no letterspaced kicker above a
  heading, no mono except for codes a person has to copy.
- `meta` is the one style for small supporting text. Join two facts with a
  comma or put them on two lines, not with a middle dot.

## Layout

- White page, 80rem column. Text columns stop at about 65 characters.
- Page openers differ by page. Pick what the page is about: a band, an open box,
  a question, or just a large heading and a sentence. Never the same centred
  heading + subtitle + three cards.
- **Lists are lists.** Rows split by a rule (`divide-y divide-border`), with a
  small label or photo on the left and the words on the right. A grid of
  bordered boxes is for things that are boxes.
- `border-2 border-foreground` marks a part of the page that you act on (a form,
  a summary). A thin `border-border` rule only separates.
- Two-column sections are uneven (1fr and 1.7fr, say), and collapse to one on a
  phone with the important column first.
- Everything works at 360px wide with no sideways scroll, and every control is
  at least 44px tall on a touch screen (`tap`, `Button`).

## Shape and depth

- Cut card: 2 to 6px corners. Round is only for a radio, a spinner and a person.
- No shadows. A dialog separates with `overlay-scrim`; a menu with a 2px ink
  edge.
- The **striker** (`striker`) is the rough brown strip. It closes a matchbox and
  tops the footer. Nothing else gets one.

## The pieces

- **`Matchbox`**: a whole box. `open` pulls the tray out; `peek` slides it a
  little when the link around it is hovered. Used in the home hero, on guide
  listings and on a guide's own page. Decorative: the name, contents and price
  are always in text beside it.
- **`SmallLabel`**: the printed label alone, for a list row, a category or an
  empty state. Width sets its size.
- **`ProductThumb`**: a product at list size. It decides between label and photo.
- **`LabelArt`**: 24 drawings, one per subject, in two inks. New art follows the
  same rules: flat shapes, no outlines thinner than 3 units, no text, one joke
  at most.
- **`Button`**: `default` (filled), `outline` (2px ink keyline, yellow under the
  cursor), `ghost`, `link`. One filled button per view.
- **Links** in prose use `link`; links in lists and menus use `quiet-link`. No
  arrows after them.
- **Fields** use `input-field` through `Input`, `Textarea` and `Select`. Every
  field has a visible label. Errors are a sentence under the field that says
  how to fix it.
- **Empty, error and not-found pages** use one `SmallLabel` (`burnt` when
  something broke, `bag` for an empty cart), a plain sentence, and one button
  that goes somewhere useful.

## Words

Plain, short and exact, from a shopkeeper. Say what a page holds, not what it
will do to your life. Buttons name the act: "Add to cart", "Send message",
"Pay with Stripe". Numbers come from the data or from a cited source; if the
shop cannot show it, the site does not say it. Nothing ships today, so nothing
promises shipping.

## Motion

Only three things move: a box's tray, a colour under the cursor, and a loading
indicator. Content does not animate itself in. `prefers-reduced-motion` stops
the first two.

## Enforcement

`npm run design:check` runs in CI after lint. It has no exceptions list to grow:

| Fails on | Instead |
|---|---|
| a raw Tailwind hue (`green-600`) | a token, or a tone class around the block |
| `shadow-*`, `backdrop-blur*` | a rule, a 2px edge or `overlay-scrim` |
| a gradient | a flat colour |
| `font-serif`, or `font-display` off a heading without `data-voice="display"` | a heading, or the attribute |
| a literal font size under 12px | `meta` or `text-sm` |
| `animate-in`, `fade-in`, `slide-in-from-*` | render it |
| `uppercase`, `tracking-wide*` | sentence case |

`tests/unit/design-tokens.test.ts` measures every text and ground pair for
4.5:1, by day, by night and inside each tone. `tests/unit/fonts.test.ts` keeps
the fonts self-hosted.
