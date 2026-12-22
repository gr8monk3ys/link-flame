export default function ProductDetailLoading() {
  return (
    <div className="grid items-start gap-10 pb-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16" role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="aspect-4/3 w-full animate-pulse rounded-md bg-muted" />
      <div className="animate-pulse">
        <div className="h-14 w-4/5 rounded-md bg-muted" />
        <div className="mt-5 h-12 w-28 rounded-md bg-muted" />
        <div className="mt-7 h-14 w-full rounded-md bg-muted sm:w-72" />
        <div className="mt-12 h-40 rounded-md bg-muted" />
      </div>
    </div>
  )
}
