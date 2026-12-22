import { formatNumber } from "@/lib/utils";

interface EcoImpactCardProps {
  carbonFootprintGrams?: number | null;
  isPlasticFree?: boolean;
  isVegan?: boolean;
  isCrueltyFree?: boolean;
  isOrganicCertified?: boolean;
}

/** What is recorded about a product, and nothing worked out from it. */
export function EcoImpactCard({
  carbonFootprintGrams,
  isPlasticFree,
  isVegan,
  isCrueltyFree,
  isOrganicCertified,
}: EcoImpactCardProps) {
  const facts = [
    isPlasticFree && "Plastic-free",
    isVegan && "Vegan",
    isCrueltyFree && "Cruelty-free",
    isOrganicCertified && "Certified organic",
  ].filter(Boolean) as string[];
  const carbon = carbonFootprintGrams && carbonFootprintGrams > 0 ? carbonFootprintGrams : null;

  if (facts.length === 0 && carbon === null) return null;

  return (
    <div data-testid="eco-impact">
      <h2 className="text-card-title">What it is made of</h2>
      <ul className="mt-2 list-disc pl-5">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
        {carbon !== null && (
          <li>
            Carbon footprint of{" "}
            {carbon >= 1000 ? `${formatNumber(carbon / 1000, 1)} kg` : `${carbon} g`} CO2e
          </li>
        )}
      </ul>
    </div>
  );
}

export default EcoImpactCard;
