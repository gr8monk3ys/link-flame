"use client"

import { useState } from "react"
import Link from "next/link"

import {
  Answer,
  Assumptions,
  Calculator,
  CheckField,
  ChoiceField,
  FieldGroup,
  Figures,
  NumberField,
} from "@/components/guides-and-tips/calculator"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { formatNumber } from "@/lib/utils"

interface FootprintFactors {
  homeEnergy: {
    electricity: number // kWh per month
    gas: number // therms per month
    renewable: number // percentage
  }
  transportation: {
    carMiles: number // miles per year
    carEfficiency: number // mpg
    publicTransit: number // miles per year
    flights: number // flights per year
  }
  lifestyle: {
    dietType: "meat-heavy" | "average" | "vegetarian" | "vegan"
    recycling: boolean
    composting: boolean
  }
}

const DEFAULT_FACTORS: FootprintFactors = {
  homeEnergy: {
    electricity: 900,
    gas: 50,
    renewable: 0
  },
  transportation: {
    carMiles: 12000,
    carEfficiency: 25,
    publicTransit: 1000,
    flights: 2
  },
  lifestyle: {
    dietType: "average",
    recycling: true,
    composting: false
  }
}

const CO2_FACTORS = {
  electricity: 0.92, // lbs CO2 per kWh
  gas: 11.7, // lbs CO2 per therm
  car: 19.6, // lbs CO2 per gallon gas
  publicTransit: 0.14, // lbs CO2 per mile
  flight: 1100, // lbs CO2 per flight (average domestic)
  diet: {
    "meat-heavy": 3.3,
    "average": 2.5,
    "vegetarian": 1.7,
    "vegan": 1.5
  } // metric tons CO2 per year
}

export function CarbonFootprintCalculator() {
  const [factors, setFactors] = useState<FootprintFactors>(DEFAULT_FACTORS)

  const calculateFootprint = () => {
    // Home Energy
    const electricityEmissions =
      factors.homeEnergy.electricity * 12 * CO2_FACTORS.electricity * (1 - factors.homeEnergy.renewable / 100)
    const gasEmissions = factors.homeEnergy.gas * 12 * CO2_FACTORS.gas

    // Transportation
    const carEmissions =
      (factors.transportation.carMiles / factors.transportation.carEfficiency) * CO2_FACTORS.car
    const transitEmissions = factors.transportation.publicTransit * CO2_FACTORS.publicTransit
    const flightEmissions = factors.transportation.flights * CO2_FACTORS.flight

    // Lifestyle
    const dietEmissions = CO2_FACTORS.diet[factors.lifestyle.dietType] * 2204.62 // convert metric tons to lbs

    // Calculate total and adjustments
    let totalEmissions =
      electricityEmissions +
      gasEmissions +
      carEmissions +
      transitEmissions +
      flightEmissions +
      dietEmissions

    // Apply recycling and composting reductions
    if (factors.lifestyle.recycling) totalEmissions *= 0.95 // 5% reduction
    if (factors.lifestyle.composting) totalEmissions *= 0.98 // 2% reduction

    return {
      total: totalEmissions / 2204.62, // convert to metric tons
      breakdown: {
        home: (electricityEmissions + gasEmissions) / 2204.62,
        transport: (carEmissions + transitEmissions + flightEmissions) / 2204.62,
        lifestyle: dietEmissions / 2204.62
      }
    }
  }

  const impact = calculateFootprint()
  const { homeEnergy, transportation, lifestyle } = factors
  // 0 mpg divides by zero; ask for a number instead of printing infinity.
  const known = Number.isFinite(impact.total)

  const setHome = (change: Partial<FootprintFactors["homeEnergy"]>) =>
    setFactors((prev) => ({ ...prev, homeEnergy: { ...prev.homeEnergy, ...change } }))
  const setTransport = (change: Partial<FootprintFactors["transportation"]>) =>
    setFactors((prev) => ({ ...prev, transportation: { ...prev.transportation, ...change } }))
  const setLifestyle = (change: Partial<FootprintFactors["lifestyle"]>) =>
    setFactors((prev) => ({ ...prev, lifestyle: { ...prev.lifestyle, ...change } }))

  const actions = [
    impact.breakdown.home > 4 && {
      href: "#energy-calculator",
      text: "Home energy is a large part of yours. See what an upgrade might save.",
    },
    impact.breakdown.transport > 4 && {
      href: "/guides-and-tips/clean-transport",
      text: "Travel is a large part of yours. Compare ways to get to work.",
    },
    impact.breakdown.lifestyle > 3 && {
      href: "/guides-and-tips/zero-waste",
      text: "Diet is a large part of yours. Start with the food you throw away.",
    },
  ].filter((action) => action !== false)

  return (
    <Calculator
      answer={
        <Answer
          title="Your carbon footprint"
          value={known ? formatNumber(impact.total, 1) : "?"}
          unit={known ? "metric tons CO₂e/year" : "The car needs an MPG above 0"}
        >
          <p className="mt-3! hidden lg:block">
            The average American footprint is 16 metric tons CO₂e/year.
          </p>
        </Answer>
      }
      detail={
        <>
          {known ? (
            <Figures
              rows={[
                ["Home energy", `${formatNumber(impact.breakdown.home, 1)} tons`],
                ["Transportation", `${formatNumber(impact.breakdown.transport, 1)} tons`],
                ["Diet", `${formatNumber(impact.breakdown.lifestyle, 1)} tons`],
              ]}
            />
          ) : null}
          <p className="mt-3! lg:hidden">
            The average American footprint is 16 metric tons CO₂e/year.
          </p>
          {actions.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {actions.map((action) => (
                <li key={action.href}>
                  <Link href={action.href} className="link tap font-bold">
                    {action.text}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <Assumptions>
            <p>
              {CO2_FACTORS.electricity} lb of CO₂ per kWh, {CO2_FACTORS.gas} lb per therm of gas,{" "}
              {CO2_FACTORS.car} lb per gallon of gasoline, {CO2_FACTORS.publicTransit} lb per
              transit mile and {formatNumber(CO2_FACTORS.flight)} lb per average domestic flight.
            </p>
            <p>
              A year of eating counts as {CO2_FACTORS.diet["meat-heavy"]} metric tons with a lot of
              meat, {CO2_FACTORS.diet.average} on average, {CO2_FACTORS.diet.vegetarian} vegetarian
              and {CO2_FACTORS.diet.vegan} vegan.
            </p>
            <p>
              Recycling takes 5% off the total and composting 2%. The three lines above are before
              that.
            </p>
          </Assumptions>
        </>
      }
      fields={
        <>
          <FieldGroup title="Home energy">
            <NumberField
              id="carbon-monthly-electricity-usage"
              name="electricity"
              label="Electricity a month (kWh)"
              value={homeEnergy.electricity}
              onChange={(electricity) => setHome({ electricity })}
            />
            <NumberField
              id="carbon-monthly-natural-gas-usage"
              name="gas"
              label="Natural gas a month (therms)"
              value={homeEnergy.gas}
              onChange={(gas) => setHome({ gas })}
            />
            <div className="sm:col-span-2">
              <div className="flex items-baseline justify-between gap-4">
                <Label>Electricity from renewables</Label>
                <span className="text-lg font-bold">{homeEnergy.renewable}%</span>
              </div>
              <Slider
                thumbLabel="Renewable energy percentage"
                value={[homeEnergy.renewable]}
                onValueChange={(value) => setHome({ renewable: value[0] ?? homeEnergy.renewable })}
                max={100}
                step={1}
                className="h-11"
              />
            </div>
          </FieldGroup>

          <FieldGroup title="Transportation">
            <NumberField
              id="carbon-annual-car-miles"
              name="carMiles"
              label="Car miles a year"
              value={transportation.carMiles}
              onChange={(carMiles) => setTransport({ carMiles })}
            />
            <NumberField
              id="carbon-car-fuel-efficiency"
              name="carEfficiency"
              label="Car fuel efficiency (MPG)"
              min={1}
              value={transportation.carEfficiency}
              onChange={(carEfficiency) => setTransport({ carEfficiency })}
            />
            <NumberField
              id="carbon-annual-public-transit-miles"
              name="publicTransit"
              label="Public transit miles a year"
              value={transportation.publicTransit}
              onChange={(publicTransit) => setTransport({ publicTransit })}
            />
            <NumberField
              id="carbon-flights-per-year"
              name="flights"
              label="Flights a year"
              inputMode="numeric"
              value={transportation.flights}
              onChange={(flights) => setTransport({ flights })}
            />
          </FieldGroup>

          <FieldGroup title="Food and waste">
            <ChoiceField
              id="carbon-diet-type"
              label="What you eat"
              value={lifestyle.dietType}
              onChange={(dietType) => setLifestyle({ dietType })}
              options={[
                ["meat-heavy", "A lot of meat"],
                ["average", "Average"],
                ["vegetarian", "Vegetarian"],
                ["vegan", "Vegan"],
              ]}
            />
            <div className="self-end">
              <CheckField
                label="We recycle regularly"
                checked={lifestyle.recycling}
                onChange={(recycling) => setLifestyle({ recycling })}
              />
              <CheckField
                label="We compost at home"
                checked={lifestyle.composting}
                onChange={(composting) => setLifestyle({ composting })}
              />
            </div>
          </FieldGroup>
        </>
      }
    />
  )
}
