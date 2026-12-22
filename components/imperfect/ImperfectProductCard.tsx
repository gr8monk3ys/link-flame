'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';

import { Matchbox } from '@/components/matchbox/Matchbox';
import { isGuideImage, labelTitle, productLabel } from '@/components/matchbox/labels';
import { Button } from '@/components/ui/button';
import { useSavedItems } from '@/hooks/useSavedItems';
import { useCart } from '@/lib/providers/CartProvider';
import { formatNumber, formatPrice } from '@/lib/utils';

export interface ImperfectProduct {
  id: string;
  title: string;
  description?: string | null;
  image: string;
  category: string;
  inventory?: number;
  hasVariants?: boolean;
  // Price information
  originalPrice: number;
  salePrice?: number | null;
  imperfectPrice: number;
  discountPercent: number;
  totalSavings: number;
  // Imperfect details
  imperfectReason?: string | null;
  imperfectReasonLabel?: string | null;
  // Reviews
  averageRating?: number | null;
  reviewCount?: number;
}

/** A product sold for less: what is wrong with it goes above the price, not in a badge. */
export function ImperfectProductCard({ product, priority = false }: { product: ImperfectProduct; priority?: boolean }) {
  const { addItemToCart } = useCart();
  const { isItemSaved, toggleSaveItem } = useSavedItems();
  const isSaved = isItemSaved(product.id);
  const reason = product.imperfectReasonLabel || product.imperfectReason;

  const handleAddToCart = useCallback(async () => {
    try {
      await addItemToCart({
        id: product.id,
        title: product.title,
        price: product.imperfectPrice,
        image: product.image,
        quantity: 1,
      });
      toast.success(`${product.title} added to cart`);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error adding to cart:', error);
      }
      toast.error('That did not reach your cart. Please try again.');
    }
  }, [addItemToCart, product]);

  const handleToggleWishlist = useCallback(() => {
    toggleSaveItem({
      id: product.id,
      title: product.title,
      price: product.imperfectPrice,
      image: product.image,
      quantity: 1,
    });
  }, [toggleSaveItem, product]);

  return (
    <article className="flex flex-col">
      <Link href={`/products/${product.id}`} className="group block">
        {isGuideImage(product.image) ? (
          <Matchbox {...productLabel(product.title)} title={labelTitle(product.title)} bottom="PDF guide" peek />
        ) : (
          <Image
            src={product.image}
            alt=""
            width={640}
            height={427}
            className="aspect-3/2 w-full rounded-md object-cover"
            priority={priority}
            sizes="(max-width: 640px) 100vw, 50vw"
          />
        )}
        <span className="mt-4 flex items-start justify-between gap-4">
          <h2 className="text-card-title underline-offset-4 group-hover:underline">{product.title}</h2>
          <span data-voice="display" className="text-right font-display text-[1.625rem] leading-none text-primary">
            {formatPrice(product.imperfectPrice)}
            <s className="mt-1 block font-sans text-base font-normal text-muted-foreground">
              {formatPrice(product.originalPrice)}
            </s>
          </span>
        </span>
      </Link>

      <p className="mt-2! text-muted-foreground">
        {reason && <span className="font-bold text-foreground">{reason}. </span>}
        {product.discountPercent}% off for it.
      </p>
      {product.averageRating && product.reviewCount ? (
        <p className="mt-1! text-muted-foreground">
          {formatNumber(product.averageRating, 1)} out of 5 from {product.reviewCount}{' '}
          {product.reviewCount === 1 ? 'review' : 'reviews'}
        </p>
      ) : null}

      <div className="mt-auto flex items-center gap-3 pt-5">
        <Button aria-label={`Add to cart: ${product.title}`} onClick={handleAddToCart}>
          Add to cart
        </Button>
        <button
          type="button"
          className="cta-secondary size-11 rounded-md"
          aria-label={isSaved ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
          aria-pressed={isSaved}
          onClick={handleToggleWishlist}
        >
          <Heart aria-hidden="true" className={isSaved ? 'size-5 fill-current text-primary' : 'size-5'} />
        </button>
      </div>
    </article>
  );
}

export default ImperfectProductCard;
