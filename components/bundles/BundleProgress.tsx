interface BundleProgressProps {
  currentItems: number
  minItems: number | null
  maxItems: number | null
}

/** How many you have picked, how many you need, and what is stopping you. */
export function BundleProgress({ currentItems, minItems, maxItems }: BundleProgressProps) {
  const min = minItems || 1
  const needed = Math.max(0, min - currentItems)
  const over = maxItems ? Math.max(0, currentItems - maxItems) : 0
  const items = (count: number) => `${count} ${count === 1 ? "item" : "items"}`

  return (
    <div>
      <p role="status" className={over > 0 ? "font-bold text-destructive" : "font-bold"}>
        {over > 0
          ? `Take out ${items(over)}. The most is ${maxItems}.`
          : needed > 0
            ? `Pick ${needed} more ${needed === 1 ? "item" : "items"}`
            : maxItems && currentItems < maxItems
              ? `That is enough. You can add ${maxItems - currentItems} more.`
              : "That is the full bundle"}
      </p>
      <div className="progress-bar mt-2" aria-hidden="true">
        <div className="progress-bar-fill" style={{ transform: `scaleX(${Math.min(currentItems / min, 1)})` }} />
      </div>
    </div>
  )
}
