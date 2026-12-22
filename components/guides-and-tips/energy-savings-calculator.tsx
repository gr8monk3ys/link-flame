"use client"

import { useState } from "react"

import {
  Answer,
  Assumptions,
  Calculator,
  CheckField,
  FieldGroup,
  Figures,
  NumberField,
} from "@/components/guides-and-tips/calculator"
import {
  BILL_SHARE_SOURCE,
  ENERGY_UPGRADES,
  energySavings,
  type BillPart,
} from "@/lib/energy-savings"
import { formatNumber, formatPrice } from "@/lib/utils"

const PARTS: Array<{ part: BillPart; title: string; cuts: string }> = [
  { part: "lighting", title: "Lighting", cuts: "lighting" },
  { part: "climate", title: "Heating and cooling", cuts: "heating and cooling" },
  { part: "refrigerator", title: "Refrigerator", cuts: "refrigerator" },
]

const years = (value: number) =>
  Number.isFinite(value) ? `${formatNumber(value, 1)} years` : "Never at this bill"

export function EnergySavingsCalculator() {
  const [monthlyBill, setMonthlyBill] = useState(150)
  const [climateShare, setClimateShare] = useState(30)
  const [selected, setSelected] = useState<string[]>([])

  const savings = energySavings({ monthlyBill, climateShare, selected })
  const chosen = savings.upgrades.length > 0

  return (
    <Calculator
      answer={
        <Answer
          title="Potential savings"
          value={formatPrice(Math.round(savings.yearlySavings)).replace(/\.00$/, "")}
          unit={chosen ? "per year" : "Tick an upgrade to see its saving"}
        />
      }
      detail={
        <>
          {chosen ? (
            <>
              <Figures
                rows={[
                  ["Total cost", `$${formatNumber(savings.cost)}`],
                  ["Pays for itself in", years(savings.paybackYears)],
                ]}
              />
              <h3 className="mt-6">Each upgrade on its own</h3>
              <ul className="mt-1 divide-y divide-border">
                {savings.upgrades.map((upgrade) => (
                  <li key={upgrade.id} className="flex justify-between gap-6 py-2.5">
                    <span>
                      <span className="block font-bold">{upgrade.name}</span>
                      <span className="block text-muted-foreground">
                        {upgrade.paybackYears > upgrade.lifespan
                          ? `Lasts ${upgrade.lifespan} years, so it does not pay for itself`
                          : `Pays for itself in ${years(upgrade.paybackYears)}`}
                      </span>
                    </span>
                    <span className="font-bold">
                      {formatPrice(upgrade.yearlySavings)} a year
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <Assumptions>
            <p>
              An upgrade only cuts the part of the bill it works on. In an average US home,
              lighting is 10% of the electricity and refrigerators are 7% (
              <a
                href={BILL_SHARE_SOURCE.href}
                className="link"
                target="_blank"
                rel="noopener noreferrer"
              >
                {BILL_SHARE_SOURCE.name}
              </a>
              ).
            </p>
            <p>
              30% for heating and cooling is only a starting guess. To find yours, compare a
              summer or winter bill with one from spring.
            </p>
            <p>
              Costs, lifespans and the size of each cut are rough typical figures, not offers.
              We do not sell any of these.
            </p>
          </Assumptions>
        </>
      }
      fields={
        <>
          <FieldGroup title="Your bill">
            <NumberField
              id="energy-average-monthly-electricity-bill"
              name="monthlyBill"
              label="Average monthly electricity bill ($)"
              value={monthlyBill}
              onChange={setMonthlyBill}
            />
            <NumberField
              id="energy-climate-share"
              name="climateShare"
              label="Heating and cooling, part of the bill (%)"
              value={climateShare}
              onChange={setClimateShare}
            />
          </FieldGroup>
          {PARTS.map(({ part, title, cuts }) => (
            <FieldGroup key={part} title={title}>
              {ENERGY_UPGRADES.filter((upgrade) => upgrade.part === part).map((upgrade) => (
                <CheckField
                  key={upgrade.id}
                  label={upgrade.name}
                  checked={selected.includes(upgrade.id)}
                  onChange={(checked) =>
                    setSelected((prev) =>
                      checked ? [...prev, upgrade.id] : prev.filter((id) => id !== upgrade.id)
                    )
                  }
                >
                  <span className="block text-muted-foreground">{upgrade.description}</span>
                  <span className="mt-1 block">
                    About ${formatNumber(upgrade.cost)}, cuts {cuts} use by {upgrade.cut}%, lasts{" "}
                    {upgrade.lifespan} years
                  </span>
                </CheckField>
              ))}
            </FieldGroup>
          ))}
        </>
      }
    />
  )
}
