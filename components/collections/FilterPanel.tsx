'use client';

import { useEffect, useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { ProductValueSummary } from '@/lib/products/values';
import { cn } from '@/lib/utils';

export interface FilterState {
  search: string;
  sortBy: 'newest' | 'price_asc' | 'price_desc' | 'rating';
  categories: string[];
  rating: number | null;
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  priceRange: {
    min: number | null;
    max: number | null;
  };
  imperfect?: boolean | null;
  subscribable?: boolean | null;
  values: string[];
}

interface FilterPanelProps {
  filters: FilterState;
  values: ProductValueSummary[];
  onFilterChange: (newFilters: Partial<FilterState>) => void;
}

interface CategoryFilter {
  name: string;
  count: number;
}

const field = 'input-field h-11 w-full rounded-md px-3 text-base';

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 font-bold">{title}</legend>
      {children}
    </fieldset>
  );
}

function CheckRow({
  id,
  name,
  label,
  count,
  checked,
  onChange,
}: {
  id: string;
  name: string;
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <Checkbox id={id} name={name} value={label} checked={checked} onCheckedChange={onChange} />
      <label htmlFor={id} className="tap flex-1 cursor-pointer">
        {label} <span className="ml-1.5 text-muted-foreground">{count}</span>
      </label>
    </div>
  );
}

function useCategories() {
  const [categories, setCategories] = useState<CategoryFilter[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/products/categories', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((payload) => {
        const list: unknown = Array.isArray(payload) ? payload : payload?.data;
        if (Array.isArray(list)) setCategories(list as CategoryFilter[]);
      })
      .catch((error) => {
        if (!controller.signal.aborted && process.env.NODE_ENV === 'development') {
          console.error('Failed to fetch product categories:', error);
        }
      });
    return () => controller.abort();
  }, []);

  return categories;
}

/**
 * Sorting is always in reach; everything else is one press away, so the shelf
 * starts at the top of the page. Groups with nothing to choose are left out.
 */
export default function FilterPanel({ filters, values, onFilterChange }: FilterPanelProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const categories = useCategories();
  const shownValues = values.filter(
    (value) => value.productCount > 0 || filters.values.includes(value.slug)
  );

  const toggle = (list: string[], item: string) =>
    list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item];

  const dateValue = (date: Date | null) => date?.toISOString().split('T')[0] ?? '';

  return (
    <div className="mt-8 border-y-2 border-foreground">
      <div className="flex items-center justify-between gap-4 py-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="cta-secondary h-11 gap-2 rounded-md px-4"
        >
          Filter
          <ChevronDown aria-hidden="true" className={cn('size-5', open && 'rotate-180')} />
        </button>

        <Select
          value={filters.sortBy}
          onValueChange={(value) => onFilterChange({ sortBy: value as FilterState['sortBy'] })}
        >
          <SelectTrigger id="sortBy" aria-label="Sort products" className="w-52">
            <SelectValue placeholder="Newest first" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="price_asc">Lowest price first</SelectItem>
            <SelectItem value="price_desc">Highest price first</SelectItem>
            <SelectItem value="rating">Best rated first</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div
        id={panelId}
        hidden={!open}
        className="border-t-2 border-foreground py-7"
      >
        <div className="grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="search" className="mb-3 block font-bold">
              Name
            </label>
            <input
              autoComplete="off"
              type="text"
              id="search"
              name="search"
              value={filters.search}
              onChange={(e) => onFilterChange({ search: e.target.value })}
              placeholder="Kitchen, bathroom…"
              className={field}
            />
          </div>

          <Group title="Price in dollars">
            <div className="grid grid-cols-2 gap-3">
              {(['min', 'max'] as const).map((edge) => (
                <input
                  key={edge}
                  inputMode="decimal"
                  autoComplete="off"
                  type="number"
                  id={`${edge}Price`}
                  name={`${edge}Price`}
                  aria-label={edge === 'min' ? 'Lowest price' : 'Highest price'}
                  placeholder={edge === 'min' ? 'From' : 'To'}
                  value={filters.priceRange[edge] ?? ''}
                  onChange={(e) =>
                    onFilterChange({
                      priceRange: {
                        ...filters.priceRange,
                        [edge]: e.target.value ? Number(e.target.value) : null,
                      },
                    })
                  }
                  className={field}
                />
              ))}
            </div>
          </Group>

          <Group title="Rating">
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  aria-pressed={filters.rating === rating}
                  aria-label={`${rating} stars and up`}
                  onClick={() =>
                    onFilterChange({ rating: filters.rating === rating ? null : rating })
                  }
                  className={cn(
                    'h-11 flex-1 rounded-md border-2 font-bold tabular-nums',
                    filters.rating === rating
                      ? 'border-ink bg-sulphur text-ink'
                      : 'border-input hover:border-foreground'
                  )}
                >
                  {rating}+
                </button>
              ))}
            </div>
          </Group>

          <Group title="Date added">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              {(['start', 'end'] as const).map((edge) => (
                <input
                  key={edge}
                  autoComplete="off"
                  type="date"
                  id={`${edge}-date`}
                  name={`${edge}Date`}
                  aria-label={edge === 'start' ? 'Added after' : 'Added before'}
                  value={dateValue(filters.dateRange[edge])}
                  onChange={(e) =>
                    onFilterChange({
                      dateRange: {
                        ...filters.dateRange,
                        [edge]: e.target.value ? new Date(e.target.value) : null,
                      },
                    })
                  }
                  className="date-field"
                />
              ))}
            </div>
          </Group>

          {categories.length > 1 && (
            <Group title="Kind">
              {categories.map((category) => (
                <CheckRow
                  key={category.name}
                  id={`category-${category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  name="category"
                  label={category.name}
                  count={category.count}
                  checked={filters.categories.includes(category.name)}
                  onChange={() =>
                    onFilterChange({ categories: toggle(filters.categories, category.name) })
                  }
                />
              ))}
            </Group>
          )}

          {shownValues.length > 0 && (
            <Group title="Values">
              {shownValues.map((value) => (
                <CheckRow
                  key={value.id}
                  id={`value-${value.slug}`}
                  name="values"
                  label={value.name}
                  count={value.productCount}
                  checked={filters.values.includes(value.slug)}
                  onChange={() => onFilterChange({ values: toggle(filters.values, value.slug) })}
                />
              ))}
            </Group>
          )}
        </div>
      </div>
    </div>
  );
}
