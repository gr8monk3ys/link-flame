'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Matchbox } from '@/components/matchbox/Matchbox';
import { labelTitle, productLabel } from '@/components/matchbox/labels';
import { useCart } from '@/lib/providers/CartProvider';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/utils';

interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  salePrice: number | null;
  image: string;
  category: string;
  inventory: number;
}

interface QuizResultsProps {
  visibleId: string;
  products: Product[];
  onRetakeQuiz?: () => void;
  showShareButton?: boolean;
}

export function QuizResults({
  visibleId,
  products,
  onRetakeQuiz,
  showShareButton = true,
}: QuizResultsProps) {
  const { addItemToCart } = useCart();
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());

  // Memoize copyToClipboard first since it's used by handleShare
  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Link copied');
    } catch {
      toast.error('Couldn’t copy the link. Select it and copy it manually.');
    }
  }, []);

  // Memoize handleAddToCart to prevent unnecessary re-renders
  const handleAddToCart = useCallback(async (product: Product) => {
    if (product.inventory <= 0) {
      toast.error('This product is out of stock');
      return;
    }

    setLoadingIds((prev) => new Set([...prev, product.id]));

    try {
      await addItemToCart({
        id: product.id,
        title: product.title,
        price: product.salePrice || product.price,
        image: product.image,
        quantity: 1,
      });
      toast.success(`${product.title} added to cart`);
    } catch {
      toast.error('Couldn’t add the item to your cart. Please try again.');
    } finally {
      setLoadingIds((prev) => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }
  }, [addItemToCart]);

  // Memoize handleShare to prevent unnecessary re-renders
  const handleShare = useCallback(async () => {
    const shareUrl = `${window.location.origin}/quiz/results/${visibleId}`;
    const shareText = 'The Link Flame guides that fit my home';

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Link Flame quiz results',
          text: shareText,
          url: shareUrl,
        });
      } catch {
        // User cancelled or share failed
        await copyToClipboard(shareUrl);
      }
    } else {
      await copyToClipboard(shareUrl);
    }
  }, [visibleId, copyToClipboard]);

  if (products.length === 0) {
    return (
      <div>
        <h1>Nothing fits those answers yet</h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          We only sell a few guides. The checked swaps from other brands cover more ground.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/swaps">See the checked swaps</Link>
          </Button>
          {onRetakeQuiz && (
            <Button onClick={onRetakeQuiz} variant="outline" size="lg">
              Take the quiz again
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>{products.length === 1 ? 'One guide fits your home' : 'The guides that fit your home'}</h1>
      <p className="mt-4 max-w-xl text-lg text-muted-foreground">
        The best match is first. Start with one, and leave the rest until it sticks.
      </p>

      <ul className="mt-10 border-t-2 border-foreground">
        {products.map((product) => {
          const isLoading = loadingIds.has(product.id);
          const isOutOfStock = product.inventory <= 0;
          const isOnSale = product.salePrice != null && product.salePrice > 0 && product.salePrice < product.price;

          return (
            <li key={product.id} className="grid gap-5 border-b-2 border-foreground py-7 sm:grid-cols-[14rem_1fr] sm:gap-8">
              <Link href={`/products/${product.id}`} tabIndex={-1} aria-hidden="true">
                <Matchbox {...productLabel(product.title)} title={labelTitle(product.title)} bottom="PDF guide" peek />
              </Link>
              <div>
                <h2 className="text-card-title">
                  <Link href={`/products/${product.id}`} className="quiet-link">
                    {product.title}
                  </Link>
                </h2>
                {product.description && (
                  <p className="mt-2 line-clamp-3 text-muted-foreground">{product.description}</p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <span data-voice="display" className="font-display text-[1.625rem] leading-none">
                    {formatPrice(product.salePrice || product.price)}
                    {isOnSale && (
                      <s className="ml-2 font-sans text-base text-muted-foreground">
                        {formatPrice(product.price)}
                      </s>
                    )}
                  </span>
                  <Button
                    onClick={() => handleAddToCart(product)}
                    disabled={isLoading || isOutOfStock}
                    aria-label={`Add to cart: ${product.title}`}
                  >
                    {isLoading ? 'Adding…' : isOutOfStock ? 'Out of stock' : 'Add to cart'}
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-8 text-lg">
        Want a product instead of a guide?{' '}
        <Link href="/swaps" className="link font-bold">
          See the swaps we checked
        </Link>
        .
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {showShareButton && (
          <Button variant="outline" onClick={handleShare}>
            Share these results
          </Button>
        )}
        {onRetakeQuiz && (
          <Button variant="outline" onClick={onRetakeQuiz}>
            Take the quiz again
          </Button>
        )}
      </div>
    </div>
  );
}
