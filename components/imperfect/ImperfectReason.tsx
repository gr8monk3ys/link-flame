/** What is wrong with it, by the reason an admin picked. */
const REASONS: Record<string, { label: string; description: string }> = {
  dented_packaging: {
    label: "Dented packaging",
    description: "The outer packaging has small dents from storage or shipping.",
  },
  label_error: {
    label: "Label printing error",
    description: "There is a small printing mistake on the label.",
  },
  short_expiry: {
    label: "Short expiry date",
    description: "It is close to its best-by date. Buy it if you plan to use it soon.",
  },
  cosmetic_imperfection: {
    label: "Cosmetic mark",
    description: "There is a small visible mark on the product or its packaging.",
  },
  previous_season: {
    label: "Older packaging",
    description: "It is in the previous packaging design.",
  },
  overstock: {
    label: "Too many in stock",
    description: "Nothing is wrong with it. We ordered more than we needed.",
  },
  sample_stock: {
    label: "Display item",
    description: "It was used as a display or a sample, and may have been opened.",
  },
  minor_damage: {
    label: "Damaged outer box",
    description: "The shipping box has cosmetic damage.",
  },
}

/** Why an item costs less, said in the open rather than behind a tooltip. */
export function ImperfectReason({ reason }: { reason: string }) {
  const known = REASONS[reason.toLowerCase().replace(/\s+/g, "_")]
  return (
    <p className="mt-0!">
      <span className="font-bold">{known?.label ?? reason}.</span>{" "}
      {known?.description}
    </p>
  )
}
