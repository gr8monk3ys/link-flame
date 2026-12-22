/** Rows the shape of the results. */
export function ResultsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="py-10 lg:py-14">
      <span className="sr-only">Loading…</span>
      <div className="grid gap-6 lg:grid-cols-[1fr_2.6fr] lg:gap-16">
        <div className="h-10 w-40 animate-pulse rounded bg-muted" />
        <div className="divide-y divide-border">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="grid grid-cols-[6rem_1fr] items-center gap-5 py-4 first:pt-0">
              <div className="aspect-[6/5] animate-pulse rounded-md bg-muted" />
              <div className="space-y-3">
                <div className="h-6 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
