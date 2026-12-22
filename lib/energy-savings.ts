/**
 * What a home upgrade takes off an electricity bill. An upgrade only cuts the
 * part of the bill it works on: a bulb saves on lighting, not on the fridge.
 */
export type BillPart = "lighting" | "climate" | "refrigerator"

/**
 * National averages for US homes: lighting 10% and refrigerators 7% of the
 * electricity used. Heating and cooling varies too much by home and climate,
 * so the shopper sets it.
 */
export const BILL_SHARE_SOURCE = {
  name: "EIA, 2015 Residential Energy Consumption Survey",
  href: "https://www.eia.gov/todayinenergy/detail.php?id=36412",
} as const
const LIGHTING_SHARE = 10
const REFRIGERATOR_SHARE = 7

export interface EnergyUpgrade {
  id: string
  name: string
  description: string
  part: BillPart
  /** Percent cut from that part of the bill. */
  cut: number
  cost: number
  /** Years. */
  lifespan: number
}

export const ENERGY_UPGRADES: EnergyUpgrade[] = [
  {
    id: "led-basic",
    name: "LED bulbs",
    description: "Replace incandescent bulbs with standard LED bulbs",
    part: "lighting",
    cut: 75,
    cost: 100,
    lifespan: 10,
  },
  {
    id: "led-smart",
    name: "Smart LED system",
    description: "LED bulbs with motion sensors and a schedule",
    part: "lighting",
    cut: 85,
    cost: 300,
    lifespan: 10,
  },
  {
    id: "smart-thermostat",
    name: "Smart thermostat",
    description: "A programmable thermostat that learns your day",
    part: "climate",
    cut: 12,
    cost: 250,
    lifespan: 5,
  },
  {
    id: "insulation",
    name: "Better insulation",
    description: "Add or upgrade wall and attic insulation",
    part: "climate",
    cut: 15,
    cost: 1500,
    lifespan: 25,
  },
  {
    id: "energy-star-fridge",
    name: "ENERGY STAR refrigerator",
    description: "Replace an old refrigerator with an ENERGY STAR model",
    part: "refrigerator",
    cut: 15,
    cost: 1200,
    lifespan: 15,
  },
]

const percent = (value: number) => Math.min(100, Math.max(0, value || 0)) / 100

export function energySavings({
  monthlyBill,
  climateShare,
  selected,
}: {
  monthlyBill: number
  /** Percent of the bill that is heating and cooling. */
  climateShare: number
  selected: readonly string[]
}) {
  const yearlyBill = Math.max(0, monthlyBill || 0) * 12
  const partCost: Record<BillPart, number> = {
    lighting: yearlyBill * percent(LIGHTING_SHARE),
    refrigerator: yearlyBill * percent(REFRIGERATOR_SHARE),
    climate: yearlyBill * percent(climateShare),
  }
  const chosen = ENERGY_UPGRADES.filter((upgrade) => selected.includes(upgrade.id))

  // Two upgrades on the same part: the second one cuts what the first left.
  const left = { ...partCost }
  for (const { part, cut } of chosen) left[part] *= 1 - percent(cut)

  const yearlySavings = (Object.keys(left) as BillPart[]).reduce(
    (sum, part) => sum + partCost[part] - left[part],
    0
  )
  const cost = chosen.reduce((sum, upgrade) => sum + upgrade.cost, 0)

  return {
    yearlySavings,
    cost,
    paybackYears: cost / yearlySavings,
    upgrades: chosen.map((upgrade) => {
      const alone = partCost[upgrade.part] * percent(upgrade.cut)
      return { ...upgrade, yearlySavings: alone, paybackYears: upgrade.cost / alone }
    }),
  }
}
