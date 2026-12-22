export default function BlogsLoading() {
  return (
    <div role="status" aria-busy="true" className="pb-16 pt-4 lg:pt-8">
      <span className="sr-only">Loading…</span>
      <div className="h-14 w-full max-w-xl animate-pulse rounded bg-muted" />
      <div className="mt-10 grid gap-6 border-y-2 border-foreground py-8 sm:grid-cols-[1fr_1.15fr] sm:gap-10 lg:gap-16 lg:py-12">
        <div className="aspect-[6/5] animate-pulse rounded-md bg-muted" />
        <div className="space-y-4 self-center">
          <div className="h-12 w-4/5 animate-pulse rounded bg-muted" />
          <div className="h-5 w-full animate-pulse rounded bg-muted" />
          <div className="h-5 w-1/3 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="mt-12 divide-y divide-border">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="grid grid-cols-[5.5rem_1fr] gap-5 py-7 sm:grid-cols-[10rem_1fr] sm:gap-10">
            <div className="aspect-[6/5] animate-pulse rounded-md bg-muted" />
            <div className="space-y-3">
              <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-5 w-full max-w-lg animate-pulse rounded bg-muted" />
              <div className="h-4 w-40 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
