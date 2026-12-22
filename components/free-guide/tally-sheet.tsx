import { SWAP_CATEGORIES, type SwapCategory } from "@/config/swaps"

/** A made-up day, and the caption says so. The rows are the PDF's own. */
const EXAMPLE_DAY: Record<SwapCategory, number> = {
  "Food packaging": 7,
  "Produce bags": 2,
  "Paper towels and wipes": 9,
  "Coffee and tea": 4,
  Bathroom: 1,
  Cleaning: 0,
  "Takeout and delivery": 0,
  Other: 1,
}

/** Tally marks in groups of five, struck with matches. */
function Marks({ count }: { count: number }) {
  const groups = Array.from({ length: Math.ceil(count / 5) }, (_, i) => Math.min(5, count - i * 5))
  return (
    <span aria-hidden="true" className="flex h-7 gap-2.5 sm:gap-3.5">
      {groups.map((marks, group) => (
        <svg key={group} viewBox="0 0 50 40" className="h-full">
          {Array.from({ length: Math.min(marks, 4) }, (_, i) => (
            <g key={i}>
              <rect x={6 + i * 10} y="8" width="3" height="31" className="fill-foreground" />
              <ellipse cx={7.5 + i * 10} cy="6" rx="3.4" ry="5" className="fill-match" />
            </g>
          ))}
          {marks === 5 && (
            <g transform="rotate(-58 24 22)">
              <rect x="22.5" y="0" width="3" height="46" className="fill-foreground" />
              <ellipse cx="24" cy="46" rx="3.4" ry="5" className="fill-match" />
            </g>
          )}
        </svg>
      ))}
    </span>
  )
}

/** The guide's one page that matters, filled in, so nobody signs up for a mystery. */
export function TallySheet() {
  const total = Object.values(EXAMPLE_DAY).reduce((sum, count) => sum + count, 0)
  return (
    <div className="tone-white rounded-sm p-4 sm:p-7">
      <table className="w-full border-collapse text-left">
        <caption className="caption-bottom pt-4 text-left text-muted-foreground">
          The sheet from the guide, filled in with a made-up day. Yours will look different.
        </caption>
        <thead>
          <tr className="border-b-2 border-foreground align-bottom font-bold">
            <th scope="col" className="pb-2 pr-3">Category</th>
            <th scope="col" className="pb-2 pr-3">Marks</th>
            <th scope="col" className="pb-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {SWAP_CATEGORIES.map((category) => (
            <tr key={category} className="border-b border-input/40">
              <th scope="row" className="py-2 pr-3 font-medium leading-tight sm:w-52">{category}</th>
              <td className="py-2 pr-3"><Marks count={EXAMPLE_DAY[category]} /></td>
              <td className="py-2 text-right text-xl font-bold tabular-nums">{EXAMPLE_DAY[category]}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-bold">
            <th scope="row" colSpan={2} className="pt-3">Day total</th>
            <td className="pt-3 text-right text-xl tabular-nums">{total}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
