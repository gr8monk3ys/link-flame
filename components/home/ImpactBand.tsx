import Link from "next/link";
import { getCatalogImpact } from "@/lib/impact";
import { formatNumber } from "@/lib/utils";

/**
 * What a year of the catalogue's swaps replaces, summed from each product's
 * measured per-unit impact. Renders nothing when there is no impact data: a
 * band of zeros would say the opposite of what this section is for.
 */
export async function ImpactBand() {
  let metrics: Awaited<ReturnType<typeof getCatalogImpact>>;
  try {
    metrics = await getCatalogImpact();
  } catch {
    return null;
  }

  const shown = metrics.slice(0, 4);
  if (shown.length === 0) return null;

  return (
    <section aria-labelledby="impact-band-heading" className="bleed tone-yellow">
      <div className="py-16 lg:py-20">
        <h2 id="impact-band-heading">What a year of swaps adds up to</h2>
        <p className="mt-4 max-w-xl text-lg">
          One of each product, used for a year, against the single-use things it replaces.
        </p>
        <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
          {shown.map((metric) => (
            <div key={metric.slug} className="flex flex-col-reverse justify-end">
              <dt className="mt-1">
                <span className="block font-bold">{metric.unit}</span>
                <span className="block">{metric.name}</span>
              </dt>
              <dd data-voice="display" className="font-display text-6xl leading-none">
                {formatNumber(Math.round(metric.total))}
              </dd>
            </div>
          ))}
        </dl>
        <Link href="/impact" className="link tap mt-8 font-bold">
          How we measure this
        </Link>
      </div>
    </section>
  );
}

export default ImpactBand;
