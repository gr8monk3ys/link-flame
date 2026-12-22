'use client';

import { useState } from 'react';
import { ProductThumb } from '@/components/matchbox/ProductThumb';
import Link from 'next/link';
import { useProducts } from '@/hooks/useProducts';
import { useCart } from '@/lib/providers/CartProvider';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { Product } from '@/types/product';

export default function ProductRecommendations() {
  const { addItemToCart, isProductInCart } = useCart();
  const { products, isLoading } = useProducts({ 
    featured: true,
    limit: 4
  });
  const [isAdding, setIsAdding] = useState<Record<string, boolean>>({});

  const handleAddToCart = async (product: Product) => {
    setIsAdding(prev => ({ ...prev, [product.id]: true }));

    try {
      await addItemToCart({
        id: product.id,
        title: product.title,
        price: product.salePrice || product.price,
        image: product.image,
        quantity: 1,
      });
    } finally {
      // Reset loading state after a short delay for better UX
      setTimeout(() => {
        setIsAdding(prev => ({ ...prev, [product.id]: false }));
      }, 600);
    }
  };

  // Nothing already in the cart, and nothing at all rather than an empty shelf.
  const suggestions = products.filter((product) => !isProductInCart(product.id)).slice(0, 3);
  if (isLoading || suggestions.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="more-heading" className="mt-16 border-t-2 border-foreground pt-8">
      <h2 id="more-heading">More from the shelf</h2>
      <ul className="mt-6 grid gap-8 sm:grid-cols-3">
        {suggestions.map((product) => (
          <li key={product.id} className="flex flex-wrap items-start gap-x-5 gap-y-3">
            <ProductThumb title={product.title} image={product.image} className="w-28" />
            <div className="min-w-40 flex-1">
              <h3 className="font-sans text-lg font-bold leading-snug">
                <Link href={`/products/${product.id}`} className="quiet-link">
                  {product.title}
                </Link>
              </h3>
              <p className="mt-0.5!">{formatPrice(product.salePrice || product.price)}</p>
              <Button
                variant="outline"
                className="mt-3"
                onClick={() => handleAddToCart(product)}
                disabled={isAdding[product.id]}
                aria-label={`Add to cart: ${product.title}`}
              >
                {isAdding[product.id] ? 'Adding…' : 'Add to cart'}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
