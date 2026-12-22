export default function BrandsLoading() {
  return (
    <div className="pb-20" role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="h-16 w-2/3 max-w-xl animate-pulse rounded-md bg-muted" />
      <div className="mt-10 grid animate-pulse border-t-2 border-foreground md:grid-cols-2 md:gap-x-16">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="grid grid-cols-[4.5rem_1fr] items-center gap-5 border-b border-border py-4">
            <div className="aspect-[6/5] rounded-md bg-muted" />
            <div className="h-10 w-3/4 rounded-md bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}
