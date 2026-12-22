'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Edit, Trash2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice } from "@/lib/utils";

interface Product {
  id: string;
  title: string;
  price: number;
  salePrice: number | null;
  inventory: number;
  category: string;
  image: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to fetch products:', error);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setProducts(products.filter((p) => p.id !== id));
      } else {
        alert('Failed to delete product');
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Failed to delete product:', error);
      }
      alert('Failed to delete product');
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.title
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesFilter =
      filter === 'all' ||
      (filter === 'low-stock' && product.inventory <= 5) ||
      (filter === 'out-of-stock' && product.inventory === 0);
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-muted-foreground" role="status">Loading products…</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>Products</h1>
          <p className="mt-3! text-muted-foreground">
            Manage your product catalog
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">Add Product</Link>
        </Button>
      </div>

      {/* Filters */}
      <div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <input aria-label="Search products" name="search" autoComplete="off"
              type="text"
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field h-11 w-full rounded-md pl-10 pr-4"
            />
          </div>
          <select aria-label="Filter by stock" name="filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input-field h-11 rounded-md px-3"
          >
            <option value="all">All Products</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full tabular-nums">
          <thead className="border-b-2 border-foreground">
            <tr>
              <th className="px-3 py-3 text-left font-bold first:pl-0">
                Product
              </th>
              <th className="px-3 py-3 text-left font-bold first:pl-0">
                Category
              </th>
              <th className="px-3 py-3 text-left font-bold first:pl-0">
                Price
              </th>
              <th className="px-3 py-3 text-left font-bold first:pl-0">
                Inventory
              </th>
              <th className="py-3 pl-3 text-right font-bold">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredProducts.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-8 text-center text-muted-foreground"
                >
                  No products found
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td className="whitespace-nowrap px-3 py-3 first:pl-0">
                    <div className="flex items-center">
                      <div className="relative size-10 overflow-hidden rounded">
                        <Image
                          src={product.image}
                          alt=""
                          width={40}
                          height={40}
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                      <div className="ml-4 min-w-0">
                        <div className="max-w-xs truncate font-bold" title={product.title}>
                          {product.title}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 first:pl-0 text-foreground">
                    {product.category}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 first:pl-0 text-foreground">
                    {product.salePrice ? (
                      <div>
                        <span className="text-muted-foreground line-through">
                          {formatPrice(product.price)}
                        </span>
                        <span className="ml-2 text-destructive">
                          {formatPrice(product.salePrice)}
                        </span>
                      </div>
                    ) : (
                      formatPrice(product.price)
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 first:pl-0">
                    <span
                      className={`inline-flex rounded-sm px-2 py-0.5 font-semibold ${
                        product.inventory === 0
                          ? 'bg-destructive-muted text-destructive'
                          : product.inventory <= 5
                          ? 'bg-warning-muted text-warning'
                          : 'bg-success-muted text-success'
                      }`}
                    >
                      {product.inventory} in stock
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 first:pl-0 text-right font-medium">
                    <div className="flex justify-end gap-2">
                      <Link aria-label={`Edit ${product.title}`}
                        href={`/admin/products/${product.id}/edit`}
                        className="flex size-11 items-center justify-center rounded-md hover:bg-accent"
                      >
                        <Edit className="size-5" />
                      </Link>
                      <button aria-label={`Delete ${product.title}`}
                        onClick={() => handleDelete(product.id)}
                        className="flex size-11 items-center justify-center rounded-md text-destructive hover:bg-accent"
                      >
                        <Trash2 className="size-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 border-t-2 border-foreground pt-4">
        <div>
          <p className="text-muted-foreground">Total Products</p>
          <p className="mt-0! text-2xl font-bold text-foreground">
            {products.length}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Low Stock</p>
          <p className="mt-0! text-2xl font-bold text-warning">
            {products.filter((p) => p.inventory <= 5 && p.inventory > 0).length}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Out of Stock</p>
          <p className="mt-0! text-2xl font-bold text-destructive">
            {products.filter((p) => p.inventory === 0).length}
          </p>
        </div>
      </div>
    </div>
  );
}
