'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useDebounce } from '@/lib/hooks/useDebounce';
import Link from 'next/link';

import { ImperfectProductCard, type ImperfectProduct } from '@/components/imperfect/ImperfectProductCard';
import { StatusPage } from '@/components/layout/status-page';
import { Button } from '@/components/ui/button';

interface FilterState {
  category: string;
  minDiscount: number | null;
  sortBy: string;
}

const SORT_OPTIONS = [
  { value: 'discount_desc', label: 'Biggest discount first' },
  { value: 'discount_asc', label: 'Smallest discount first' },
  { value: 'price_asc', label: 'Price, low to high' },
  { value: 'price_desc', label: 'Price, high to low' },
  { value: 'newest', label: 'Newest first' },
];

const DISCOUNT_OPTIONS = [
  { value: null, label: 'Any discount' },
  { value: 20, label: '20% off or more' },
  { value: 30, label: '30% off or more' },
  { value: 40, label: '40% off or more' },
  { value: 50, label: '50% off or more' },
];

const GRID = 'mt-10 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:gap-x-16';
const SELECT = 'input-field h-11 w-full rounded-md px-3 text-base sm:w-auto';

/** Products with something small wrong with them, sold for less. */
export default function ImperfectPage() {
  const [products, setProducts] = useState<ImperfectProduct[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [shelfIsEmpty, setShelfIsEmpty] = useState(false);
  const [pageSize] = useState(12);

  const [filters, setFilters] = useState<FilterState>({
    category: '',
    minDiscount: null,
    sortBy: 'discount_desc',
  });

  const debouncedFilters = useDebounce(filters, 300);

  // Build query params
  const queryParams = useMemo(() => {
    const params = new URLSearchParams();
    params.append('page', currentPage.toString());
    params.append('pageSize', pageSize.toString());

    if (debouncedFilters.category) {
      params.append('category', debouncedFilters.category);
    }
    if (debouncedFilters.minDiscount !== null) {
      params.append('minDiscount', debouncedFilters.minDiscount.toString());
    }
    if (debouncedFilters.sortBy) {
      params.append('sortBy', debouncedFilters.sortBy);
    }

    return params;
  }, [currentPage, pageSize, debouncedFilters]);

  // Fetch imperfect products
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/products/imperfect?${queryParams.toString()}`);

        if (!response.ok) {
          throw new Error('Failed to fetch imperfect products');
        }

        const data = await response.json();

        setProducts(data.data || []);
        setTotalPages(data.meta?.pagination?.totalPages || 1);
        setTotalItems(data.meta?.pagination?.total || 0);
        setShelfIsEmpty(
          !queryParams.has('category') && !queryParams.has('minDiscount') && !data.meta?.pagination?.total
        );

        // Only an unfiltered answer knows every category; a filtered one would
        // drop the others from the menu.
        if (!queryParams.has('category')) {
          setCategories([...new Set<string>((data.data ?? []).map((p: ImperfectProduct) => p.category))]);
        }
      } catch (err) {
        if (process.env.NODE_ENV === 'development') {
          console.error('Error fetching imperfect products:', err);
        }
        setError('The list did not load. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [queryParams]);

  const handleFilterChange = useCallback((newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setCurrentPage(1);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Nothing on this shelf at all, as opposed to nothing left after filtering.
  if (shelfIsEmpty) {
    return (
      <StatusPage title="Perfectly imperfect, and empty" tone="teal">
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          This shelf is for things with a dent, a misprint or a short date, sold for less. There is
          nothing on it, because everything we sell today is a PDF, and a PDF does not dent.
        </p>
        <Button asChild size="lg" className="mt-7">
          <Link href="/products">See the guides</Link>
        </Button>
      </StatusPage>
    );
  }

  return (
    <div className="pb-20">
      <h1>Perfectly imperfect</h1>
      <p className="mt-5 max-w-xl text-lg text-muted-foreground">
        Something small is wrong with each of these, so it costs less. What is wrong is written
        next to the price.
      </p>

      <div className="mt-8 flex flex-col gap-3 border-y-2 border-foreground py-3.5 sm:flex-row sm:flex-wrap sm:items-center">
        <p className="mr-auto font-bold" role="status">
          {isLoading ? 'Loading…' : `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
        </p>
        {categories.length > 0 && (
          <select
            name="category"
            value={filters.category}
            onChange={(e) => handleFilterChange({ category: e.target.value })}
            className={SELECT}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        )}
        <select
          name="minDiscount"
          value={filters.minDiscount ?? ''}
          onChange={(e) =>
            handleFilterChange({
              minDiscount: e.target.value ? Number(e.target.value) : null,
            })
          }
          className={SELECT}
          aria-label="Filter by discount"
        >
          {DISCOUNT_OPTIONS.map((opt) => (
            <option key={opt.label} value={opt.value ?? ''}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          name="sortBy"
          value={filters.sortBy}
          onChange={(e) => handleFilterChange({ sortBy: e.target.value })}
          className={SELECT}
          aria-label="Sort products"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <div className="mt-10" role="alert">
          <p className="text-lg font-bold text-destructive">{error}</p>
          <Button className="mt-4" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </div>
      ) : isLoading ? (
        <div className={GRID} aria-hidden="true">
          {[1, 2, 3, 4].map((key) => (
            <div key={key} className="animate-pulse space-y-4">
              <div className="aspect-3/2 w-full rounded-md bg-muted" />
              <div className="h-7 w-3/4 rounded-md bg-muted" />
              <div className="h-11 w-36 rounded-md bg-muted" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10">
          <h2>Nothing matches</h2>
          <Button
            variant="outline"
            className="mt-5"
            onClick={() => handleFilterChange({ category: '', minDiscount: null })}
          >
            Take off the filters
          </Button>
        </div>
      ) : (
        <div className={GRID}>
          {products.map((product, index) => (
            <ImperfectProductCard key={product.id} product={product} priority={index < 2} />
          ))}
        </div>
      )}

      {!isLoading && totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-14 flex items-center gap-3 border-t-2 border-foreground pt-5">
          <Button variant="outline" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
            Previous
          </Button>
          <span className="font-bold tabular-nums" aria-current="page">
            Page {currentPage} of {totalPages}
          </span>
          <Button variant="outline" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
