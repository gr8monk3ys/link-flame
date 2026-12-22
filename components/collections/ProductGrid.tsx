'use client';

import { memo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/lib/providers/CartProvider';
import { useSavedItems } from '@/hooks/useSavedItems';
import { toast } from 'sonner';
import { ImperfectBadge } from '@/components/imperfect/ImperfectBadge';
import { Button } from '@/components/ui/button';
import { Matchbox, SmallLabel } from '@/components/matchbox/Matchbox';
import { isGuideImage, labelTitle, productLabel } from '@/components/matchbox/labels';
import { Heart } from 'lucide-react';
import { formatNumber, formatPrice } from "@/lib/utils";

interface Product {
  id: string;
  title: string;
  price: number;
  salePrice?: number | null;
  image: string;
  category: string;
  description?: string;
  reviews: { rating: number }[];
  createdAt: Date;
  isSubscribable?: boolean;
  // Imperfect product fields
  isImperfect?: boolean;
  imperfectReason?: string | null;
  imperfectDiscount?: number | null;
  imperfectPrice?: number | null;
}

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  /** True when the catalogue request itself failed, as opposed to returning nothing. */
  loadFailed?: boolean;
  onRetry?: () => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
}

// Helper functions moved outside component to prevent recreation
const getAverageRating = (reviews: { rating: number }[]) => {
  if (reviews.length === 0) return null;
  const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
  return formatNumber(sum / reviews.length, 1);
};

const GRID = 'grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:gap-x-16';

export function ProductGridLoading() {
  return (
    <div className={GRID} data-testid="loading">
      {[1, 2, 3, 4].map((key) => (
        <div key={key} className="animate-pulse space-y-4">
          <div className="aspect-3/2 w-full rounded-md bg-muted" />
          <div className="h-7 w-3/4 rounded-md bg-muted" />
          <div className="h-5 w-full rounded-md bg-muted" />
          <div className="h-11 w-36 rounded-md bg-muted" />
        </div>
      ))}
    </div>
  );
}

function Notice({ title, children, role }: { title: string; children: React.ReactNode; role?: string }) {
  return (
    <div role={role} className="grid items-center gap-8 py-4 sm:grid-cols-[13rem_1fr]">
      <SmallLabel art="burnt" tone="yellow" className="max-w-52" />
      <div>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

function ProductGridEmptyState() {
  return (
    <Notice title="No products match">
      <p className="mt-3 max-w-md text-lg text-muted-foreground">
        Take off a filter, or look through the reusables we checked from other brands.
      </p>
      <Button asChild className="mt-6">
        <Link href="/swaps">See the checked swaps</Link>
      </Button>
    </Notice>
  );
}

function ProductGridErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <Notice title="The shelf did not load" role="alert">
      <p className="mt-3 max-w-md text-lg text-muted-foreground">
        That is our fault, not your filters. Try again in a moment.
      </p>
      {onRetry ? (
        <Button className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </Notice>
  );
}

function Price({ product }: { product: Product }) {
  const now = product.isImperfect && product.imperfectPrice
    ? product.imperfectPrice
    : product.salePrice || product.price;
  return (
    <span data-voice="display" className="text-right font-display text-[1.625rem] leading-none text-primary">
      {formatPrice(now)}
      {now < product.price ? (
        <s className="mt-1 block font-sans text-base font-normal text-muted-foreground">
          {formatPrice(product.price)}
        </s>
      ) : null}
    </span>
  );
}

function ProductCard({
  product,
  priority,
  isSaved,
  onAddToCart,
  onToggleWishlist,
}: {
  product: Product;
  priority: boolean;
  isSaved: boolean;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => Promise<void>;
}) {
  const rating = getAverageRating(product.reviews);

  return (
    <div className="flex flex-col" data-testid="product-card">
      <Link href={`/products/${product.id}`} className="group block">
        {isGuideImage(product.image) ? (
          <Matchbox
            {...productLabel(product.title)}
            title={labelTitle(product.title)}
            bottom="PDF guide"
            peek
          />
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
          <Price product={product} />
        </span>
      </Link>

      {product.description && (
        <p className="mt-2 line-clamp-3 text-muted-foreground">{product.description}</p>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-2 empty:hidden">
        {product.isImperfect && product.imperfectDiscount ? (
          <ImperfectBadge discountPercent={product.imperfectDiscount} />
        ) : null}
        {product.isSubscribable ? <span className="badge">Subscribe &amp; Save</span> : null}
        {rating ? (
          <span className="font-semibold">
            {rating} out of 5 from {product.reviews.length}{' '}
            {product.reviews.length === 1 ? 'review' : 'reviews'}
          </span>
        ) : null}
      </div>

      <div className="mt-auto flex items-center gap-3 pt-5">
        <Button
          data-testid="add-to-cart-button"
          aria-label={`Add to cart: ${product.title}`}
          onClick={() => onAddToCart(product)}
        >
          Add to cart
        </Button>
        <button
          type="button"
          className="cta-secondary size-11 rounded-md"
          aria-label={`${isSaved ? 'Remove' : 'Add'} ${product.title} ${isSaved ? 'from' : 'to'} wishlist`}
          aria-pressed={isSaved}
          onClick={() => void onToggleWishlist(product)}
        >
          <Heart aria-hidden="true" className={isSaved ? 'size-5 fill-current text-primary' : 'size-5'} />
        </button>
      </div>
    </div>
  );
}

function ProductPagination({
  currentPage,
  onPageChange,
  pageSize,
  onPageSizeChange,
  totalPages,
}: {
  currentPage: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  totalPages: number;
}) {
  return (
    <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t-2 border-foreground pt-5">
      <nav aria-label="Pages" className="flex items-center gap-3">
        <Button variant="outline" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
          Previous
        </Button>
        <span className="font-bold tabular-nums" aria-current="page">
          Page {currentPage} of {totalPages}
        </span>
        <Button variant="outline" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}>
          Next
        </Button>
      </nav>
      <div className="flex items-center gap-3">
        <label htmlFor="products-per-page">Per page</label>
        <select
          name="pageSize"
          id="products-per-page"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="input-field h-11 rounded-md px-3 text-base"
        >
          {[12, 24, 36, 48].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function ProductGrid({
  products,
  isLoading,
  loadFailed,
  onRetry,
  currentPage,
  totalPages,
  onPageChange,
  pageSize,
  onPageSizeChange
}: ProductGridProps) {
  const { addItemToCart } = useCart();
  const { isItemSaved, toggleSaveItem } = useSavedItems();

  // Memoized add to cart handler
  const handleAddToCart = useCallback(async (product: Product) => {
    try {
      const cartItem = {
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: 1
      };

      await addItemToCart(cartItem);
      toast.success(`${product.title} added to cart`);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Error adding to cart:", error);
      }
      toast.error("That did not reach your cart. Please try again.");
    }
  }, [addItemToCart]);

  // Memoized wishlist handler
  const handleWishlist = useCallback(
    async (product: Product) => {
      await toggleSaveItem({
        id: product.id,
        title: product.title,
        price: product.imperfectPrice ?? product.salePrice ?? product.price,
        image: product.image,
        quantity: 1,
      });
    },
    [toggleSaveItem]
  );

  if (isLoading) {
    return <ProductGridLoading />;
  }

  if (loadFailed) {
    return <ProductGridErrorState onRetry={onRetry} />;
  }

  if (products.length === 0) {
    return <ProductGridEmptyState />;
  }

  return (
    <div>
      <div className={GRID}>
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            priority={currentPage === 1 && index < 2}
            isSaved={isItemSaved(product.id)}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleWishlist}
          />
        ))}
      </div>

      {/* One page needs no page controls. A smaller page size in the URL does. */}
      {(totalPages > 1 || currentPage > 1 || pageSize !== 12) && (
        <ProductPagination
          currentPage={currentPage}
          onPageChange={onPageChange}
          pageSize={pageSize}
          onPageSizeChange={onPageSizeChange}
          totalPages={totalPages}
        />
      )}
    </div>
  );
}

// Export memoized component to prevent unnecessary re-renders
export default memo(ProductGrid);
