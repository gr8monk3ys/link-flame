import { describe, expect, it } from "vitest"

import { ENERGY_UPGRADES, energySavings } from "@/lib/energy-savings"

const bill = { monthlyBill: 150, climateShare: 30 } // $1,800 a year

describe("energySavings", () => {
  it("cuts only the part of the bill an upgrade works on", () => {
    // Lighting is 10% of the bill, $180; LEDs cut 75% of it.
    const result = energySavings({ ...bill, selected: ["led-basic"] })
    expect(result.yearlySavings).toBeCloseTo(135)
    expect(result.paybackYears).toBeCloseTo(100 / 135)
  })

  it("lets a second upgrade on the same part cut only what is left", () => {
    // Heating and cooling is $540: 12% off, then 15% off the rest.
    const result = energySavings({ ...bill, selected: ["smart-thermostat", "insulation"] })
    expect(result.yearlySavings).toBeCloseTo(540 * (1 - 0.88 * 0.85))
    expect(result.cost).toBe(1750)
  })

  it("never saves more than the parts it touches, even with everything ticked", () => {
    const all = ENERGY_UPGRADES.map((upgrade) => upgrade.id)
    const result = energySavings({ ...bill, selected: all })
    expect(result.yearlySavings).toBeLessThan(1800 * 0.47)
  })

  it("saves nothing, and never pays back, on an empty bill", () => {
    const result = energySavings({ monthlyBill: 0, climateShare: 30, selected: ["led-basic"] })
    expect(result.yearlySavings).toBe(0)
    expect(Number.isFinite(result.paybackYears)).toBe(false)
  })

  it("keeps a share typed outside 0 to 100 inside it", () => {
    const over = energySavings({ ...bill, climateShare: 400, selected: ["insulation"] })
    expect(over.yearlySavings).toBeCloseTo(1800 * 0.15)
  })
})
