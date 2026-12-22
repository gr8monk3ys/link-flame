export default function AccountLoading() {
  return (
    <div className="pb-20" role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="h-14 w-72 max-w-full animate-pulse rounded-sm bg-muted" />
      <div className="mt-10 divide-y divide-border border-y-2 border-foreground">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-6 py-5">
            <div className="aspect-[6/5] w-20 animate-pulse rounded-md bg-muted" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-1/2 animate-pulse rounded-sm bg-muted" />
              <div className="h-4 w-1/3 animate-pulse rounded-sm bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
