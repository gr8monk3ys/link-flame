import { ProductGridLoading } from '@/components/collections/ProductGrid';

/** Placeholder for the shop, with the real heading and the grid's own skeleton. */
export default function CollectionsPageSkeleton() {
  return (
    <div className="pb-20" role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <h1>Guides</h1>
      <div className="mt-4 h-20 max-w-xl animate-pulse rounded-md bg-muted" />
      <div className="mt-8 h-[4.75rem] border-y-2 border-foreground" />
      <div className="mt-10">
        <ProductGridLoading />
      </div>
    </div>
  );
}
