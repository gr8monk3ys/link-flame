'use client'

import * as React from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { BRAND_CERTIFICATIONS, BRAND_VALUES } from '@/lib/brands/constants'

const MENUS = [
  { key: 'certification', label: 'Certification', options: BRAND_CERTIFICATIONS },
  { key: 'value', label: 'Ownership and values', options: BRAND_VALUES },
] as const

/** Two menus that write the query string; the page reads it on the server. */
export function BrandFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const hasActiveFilters = MENUS.some((menu) => searchParams.get(menu.key))

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    // A new filter starts again at page one.
    params.delete('page')
    router.push(`/brands?${params.toString()}`)
  }

  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-4 border-y-2 border-foreground py-4">
      {MENUS.map((menu) => (
        <div key={menu.key} className="w-full sm:w-auto">
          <label htmlFor={`brand-${menu.key}`} className="mb-1.5 block font-bold">
            {menu.label}
          </label>
          <select
            id={`brand-${menu.key}`}
            name={menu.key}
            value={searchParams.get(menu.key) ?? ''}
            onChange={(event) => updateFilter(menu.key, event.target.value)}
            className="input-field h-11 w-full rounded-md px-3 text-base sm:min-w-60"
          >
            <option value="">Any</option>
            {menu.options.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.name}
              </option>
            ))}
          </select>
        </div>
      ))}
      {hasActiveFilters && (
        <Button variant="outline" onClick={() => router.push('/brands')}>
          Clear
        </Button>
      )}
    </div>
  )
}

export default BrandFilters
