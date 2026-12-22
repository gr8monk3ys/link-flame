export default function ImperfectLoading() {
  return (
    <div className="grid animate-pulse items-center gap-8 pb-20 pt-4 sm:grid-cols-[minmax(0,16rem)_1fr] sm:gap-12 lg:gap-20 lg:py-20" role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="aspect-[6/5] w-full max-w-48 rounded-md bg-muted sm:max-w-none" />
      <div>
        <div className="h-14 w-4/5 rounded-md bg-muted" />
        <div className="mt-5 h-20 max-w-xl rounded-md bg-muted" />
      </div>
    </div>
  )
}
