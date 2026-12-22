'use client';

import { useState } from 'react';
import { ProductThumb } from '@/components/matchbox/ProductThumb';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/lib/providers/CartProvider';
import { useSavedItems, SavedItem } from '@/hooks/useSavedItems';

export default function SavedItems() {
  const { savedItems, removeSavedItem, isLoading } = useSavedItems();
  const { addItemToCart } = useCart();
  const [movingToCart, setMovingToCart] = useState<Record<string, boolean>>({});

  if (isLoading || savedItems.length === 0) {
    return null;
  }

  const handleMoveToCart = async (item: SavedItem) => {
    setMovingToCart(prev => ({ ...prev, [item.id]: true }));
    
    try {
      // Add to cart
      await addItemToCart({
        id: item.id,
        title: item.title,
        price: item.price,
        image: item.image,
        quantity: 1,
      });
      
      // Remove from saved items
      removeSavedItem(item.id);
    } finally {
      // Reset loading state after a short delay
      setTimeout(() => {
        setMovingToCart(prev => ({ ...prev, [item.id]: false }));
      }, 600);
    }
  };

  return (
    <section aria-labelledby="saved-heading" className="mt-12">
      <h2 id="saved-heading">Saved for later</h2>
      <ul className="mt-3 divide-y-2 divide-border">
        {savedItems.map(item => (
          <li key={item.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5">
            <ProductThumb title={item.title} image={item.image} className="w-20" />
            <div className="min-w-40 flex-1">
              <h3 className="font-sans text-lg font-bold">
                <Link href={`/products/${item.id}`} className="quiet-link">
                  {item.title}
                </Link>
              </h3>
              <p className="mt-0.5!">{formatPrice(item.price)}</p>
            </div>
            <Button
              variant="outline"
              onClick={() => handleMoveToCart(item)}
              disabled={movingToCart[item.id]}
              aria-label={`Move ${item.title} to cart`}
            >
              {movingToCart[item.id] ? 'Moving…' : 'Move to cart'}
            </Button>
            <button
              type="button"
              className="link tap font-semibold"
              onClick={() => removeSavedItem(item.id)}
              aria-label={`Remove ${item.title} from saved items`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
