'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

const CATEGORIES = [
  'Kitchen',
  'Bathroom',
  'Personal Care',
  'Home',
  'Fashion',
  'Food & Drink',
  'Outdoor',
  'Office',
  'Uncategorized',
]

async function fetchCsrfToken(): Promise<string> {
  const res = await fetch('/api/csrf')
  if (!res.ok) {
    throw new Error('Failed to fetch CSRF token')
  }
  const data = await res.json()
  return data.token
}

export default function AdminProductNewPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [salePrice, setSalePrice] = useState('')
  const [image, setImage] = useState('')
  const [category, setCategory] = useState('Uncategorized')
  const [inventory, setInventory] = useState('0')

  function validate(): string | null {
    if (!title.trim()) {
      return 'Title is required'
    }
    const priceNum = parseFloat(price)
    if (isNaN(priceNum) || priceNum <= 0) {
      return 'Price must be a positive number'
    }
    if (salePrice.trim()) {
      const salePriceNum = parseFloat(salePrice)
      if (isNaN(salePriceNum) || salePriceNum <= 0) {
        return 'Sale price must be a positive number'
      }
      if (salePriceNum >= priceNum) {
        return 'Sale price must be less than regular price'
      }
    }
    if (!image.trim()) {
      return 'Image URL is required'
    }
    try {
      new URL(image)
    } catch {
      return 'Image must be a valid URL'
    }
    const inventoryNum = parseInt(inventory, 10)
    if (isNaN(inventoryNum) || inventoryNum < 0) {
      return 'Inventory must be a non-negative whole number'
    }
    return null
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault()
    setError(null)

    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)

    try {
      const csrfToken = await fetchCsrfToken()

      const body: Record<string, unknown> = {
        title: title.trim(),
        price: parseFloat(price),
        image: image.trim(),
        category,
      }

      if (subtitle.trim()) {
        body.subtitle = subtitle.trim()
      }
      if (description.trim()) {
        body.description = description.trim()
      }
      if (salePrice.trim()) {
        body.salePrice = parseFloat(salePrice)
      }

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        const message = data.error?.message || 'Failed to create product'
        setError(message)
        return
      }

      router.push('/admin/products')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/products"
          className="link tap font-semibold"
        >
          Back to Products
        </Link>
      </div>

      <div>
        <h1>Add New Product</h1>
        <p className="mt-3! text-muted-foreground">
          Create a new product in your catalog
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-md bg-destructive-muted p-4 font-bold text-destructive" role="alert">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="max-w-2xl border-t-2 border-foreground pt-6">
        <div className="space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block font-bold">
              Title <span className="text-destructive">*</span>
            </label>
            <input name="title" autoComplete="off"
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={200}
              className="input-field mt-1 block h-11 w-full rounded-md px-3"
              placeholder="e.g., Bamboo Toothbrush Set"
            />
          </div>

          {/* Subtitle */}
          <div>
            <label htmlFor="subtitle" className="block font-bold">
              Subtitle
            </label>
            <input name="subtitle" autoComplete="off"
              id="subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              maxLength={200}
              className="input-field mt-1 block h-11 w-full rounded-md px-3"
              placeholder="e.g., Pack of 4 - Soft Bristles"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block font-bold">
              Description
            </label>
            <textarea name="description" autoComplete="off"
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={2000}
              className="input-field mt-1 block w-full rounded-md px-3 py-2"
              placeholder="Describe the product…"
            />
          </div>

          {/* Price and Sale Price */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="price" className="block font-bold">
                Price ($) <span className="text-destructive">*</span>
              </label>
              <input inputMode="decimal" name="price" autoComplete="off"
                id="price"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                min="0.01"
                step="0.01"
                className="input-field mt-1 block h-11 w-full rounded-md px-3"
                placeholder="0.00"
              />
            </div>

            <div>
              <label htmlFor="salePrice" className="block font-bold">
                Sale Price ($)
              </label>
              <input inputMode="decimal" name="salePrice" autoComplete="off"
                id="salePrice"
                type="number"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                min="0.01"
                step="0.01"
                className="input-field mt-1 block h-11 w-full rounded-md px-3"
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label htmlFor="image" className="block font-bold">
              Image URL <span className="text-destructive">*</span>
            </label>
            <input name="image" autoComplete="off"
              id="image"
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              required
              className="input-field mt-1 block h-11 w-full rounded-md px-3"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          {/* Category and Inventory */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="block font-bold">
                Category
              </label>
              <select name="category"
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field mt-1 block h-11 w-full rounded-md px-3"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="inventory" className="block font-bold">
                Inventory
              </label>
              <input inputMode="numeric" name="inventory" autoComplete="off"
                id="inventory"
                type="number"
                value={inventory}
                onChange={(e) => setInventory(e.target.value)}
                min="0"
                step="1"
                className="input-field mt-1 block h-11 w-full rounded-md px-3"
                placeholder="0"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button asChild variant="outline">
              <Link href="/admin/products">Cancel</Link>
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <span className="inline-flex shrink-0 animate-spin"><Loader2 className="size-4" /></span>}
              {loading ? 'Creating…' : 'Create Product'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
