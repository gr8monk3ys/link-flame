"use client"

import { useState } from "react"

import {
  Answer,
  Assumptions,
  ChoiceField,
  Figures,
  NumberField,
} from "@/components/guides-and-tips/calculator"
import { formatNumber, formatPrice } from "@/lib/utils"

interface TransportMode {
  name: string
  co2PerKm: number // grams of CO2 per kilometer
  costPerKm: number // cost per kilometer
  alternative?: {
    name: string
    co2Savings: number // percentage reduction
  }
}

const transportModes: [TransportMode, ...TransportMode[]] = [
  {
    name: "Gasoline car",
    co2PerKm: 192,
    costPerKm: 0.12,
    alternative: { name: "Electric car", co2Savings: 60 },
  },
  { name: "Public transit", co2PerKm: 89, costPerKm: 0.05 },
  { name: "E-bike", co2PerKm: 22, costPerKm: 0.02 },
  { name: "Walking or cycling", co2PerKm: 0, costPerKm: 0 },
]

export function TransportCalculator() {
  const [mode, setMode] = useState<TransportMode>(transportModes[0])
  const [distance, setDistance] = useState(20) // daily commute in km
  const [daysPerWeek, setDaysPerWeek] = useState(5)

  const yearlyDistance = distance * daysPerWeek * 52
  const yearlyCO2 = (m: TransportMode) => (yearlyDistance * m.co2PerKm) / 1000 // convert to kg
  const yearlyCost = yearlyDistance * mode.costPerKm

  // The same trips by every other means, worst first.
  const others = transportModes
    .filter((m) => m !== mode)
    .map((m): [string, string] => [m.name, `${formatNumber(yearlyCO2(m), 1)} kg`])
  const alternative = mode.alternative

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
      <div className="grid grid-cols-2 content-start gap-5 max-sm:[&>:first-child]:col-span-2 sm:grid-cols-3 lg:grid-cols-1">
        <ChoiceField
          id="transport-mode"
          label="How you travel"
          value={mode.name}
          onChange={(name) => setMode(transportModes.find((m) => m.name === name) ?? mode)}
          options={transportModes.map((m) => [m.name, m.name])}
        />
        <NumberField
          id="transport-daily-distance"
          name="distance"
          label="Distance a day (km)"
          min={1}
          value={distance}
          onChange={setDistance}
        />
        <NumberField
          id="transport-days-per-week"
          name="daysPerWeek"
          label="Days a week"
          inputMode="numeric"
          min={1}
          max={7}
          value={daysPerWeek}
          onChange={setDaysPerWeek}
        />
      </div>

      <div className="tone-white overflow-hidden rounded-md [--border:192_18%_80%]">
        <Answer
          title="CO₂ in a year"
          value={formatNumber(yearlyCO2(mode), 1)}
          unit="kg"
        />
        <div className="p-4 text-ink sm:p-7">
          <Figures
            rows={[
              ["Distance in a year", `${formatNumber(yearlyDistance, 0)} km`],
              ["Cost in a year", formatPrice(yearlyCost)],
            ]}
          />
          <h2 className="mt-6 text-[1.75rem]">The same trips by other means</h2>
          <div className="mt-2">
            <Figures
              rows={[
                ...(alternative
                  ? [
                      [
                        alternative.name,
                        `${formatNumber(yearlyCO2(mode) * (1 - alternative.co2Savings / 100), 1)} kg`,
                      ] as const,
                    ]
                  : []),
                ...others,
              ]}
            />
          </div>
          <Assumptions>
            <p>
              Grams of CO₂ per kilometer:{" "}
              {transportModes.map((m) => `${m.name.toLowerCase()} ${m.co2PerKm}`).join(", ")}. An
              electric car counts as 60% less than a gasoline car.
            </p>
            <p>
              Cost per kilometer:{" "}
              {transportModes
                .map((m) => `${m.name.toLowerCase()} ${formatPrice(m.costPerKm)}`)
                .join(", ")}
              . A year is 52 weeks.
            </p>
          </Assumptions>
        </div>
      </div>
    </div>
  )
}
