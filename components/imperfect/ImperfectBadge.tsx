import { cn, formatPrice } from "@/lib/utils"

/** The markdown on an item with a fault, in the yellow ink. */
export function ImperfectBadge({
  discountPercent,
  className,
}: {
  discountPercent: number
  className?: string
}) {
  return (
    <span className={cn("tone-yellow rounded-sm px-2 py-0.5 text-sm font-bold", className)}>
      {discountPercent}% off
    </span>
  )
}

/** The dollars taken off. */
export function ImperfectSavingsBadge({
  originalPrice,
  imperfectPrice,
  className,
}: {
  originalPrice: number
  imperfectPrice: number
  className?: string
}) {
  return (
    <span className={cn("font-bold text-success", className)}>
      You save {formatPrice(originalPrice - imperfectPrice)}
    </span>
  )
}
