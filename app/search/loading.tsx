import { ResultsSkeleton } from './ResultsSkeleton'

export default function SearchLoading() {
  return (
    <>
      <div className="bleed tone-yellow -mt-8">
        <div className="py-10 lg:py-14">
          <div className="h-14 w-full max-w-xl animate-pulse rounded bg-muted" />
          <div className="mt-6 h-24 w-full max-w-3xl animate-pulse rounded bg-muted" />
        </div>
      </div>
      <ResultsSkeleton />
    </>
  )
}
