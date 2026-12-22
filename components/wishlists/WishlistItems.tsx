'use client';

import { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { AccountSpinner, Notice } from '@/components/account/AccountParts';
import { ProductThumb } from '@/components/matchbox/ProductThumb';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { formatPrice, formatDate } from '@/lib/utils';

export interface WishlistItem {
  id: string;
  productId: string;
  note: string | null;
  addedAt: string;
  product: {
    id: string;
    title: string;
    price: number;
    salePrice: number | null;
    image: string;
    category?: string;
  };
}

interface WishlistOption {
  id: string;
  name: string;
}

interface WishlistItemsProps {
  items: WishlistItem[];
  wishlists?: WishlistOption[];
  currentWishlistId: string;
  onRemove: (productId: string) => Promise<void>;
  onMoveToCart: (item: WishlistItem) => Promise<void>;
  onMoveTo?: (productId: string, toWishlistId: string) => Promise<void>;
  onUpdateNote?: (itemId: string, note: string | null) => Promise<void>;
  isLoading?: boolean;
}

export function WishlistItems({
  items,
  wishlists = [],
  currentWishlistId,
  onRemove,
  onMoveToCart,
  onMoveTo,
  onUpdateNote,
  isLoading = false,
}: WishlistItemsProps) {
  const [movingToCart, setMovingToCart] = useState<Record<string, boolean>>({});
  const [removing, setRemoving] = useState<Record<string, boolean>>({});
  const [moveDialogItem, setMoveDialogItem] = useState<WishlistItem | null>(null);
  const [noteDialogItem, setNoteDialogItem] = useState<WishlistItem | null>(null);
  const [noteText, setNoteText] = useState('');

  // Memoize filtered wishlists to prevent recalculation on every render
  const otherWishlists = useMemo(
    () => wishlists.filter((w) => w.id !== currentWishlistId),
    [wishlists, currentWishlistId]
  );

  // Memoize event handlers to prevent unnecessary re-renders
  // Must be defined before any conditional returns to follow Rules of Hooks
  const handleMoveToCart = useCallback(async (item: WishlistItem) => {
    setMovingToCart((prev) => ({ ...prev, [item.productId]: true }));
    try {
      await onMoveToCart(item);
    } finally {
      setMovingToCart((prev) => ({ ...prev, [item.productId]: false }));
    }
  }, [onMoveToCart]);

  const handleRemove = useCallback(async (productId: string) => {
    setRemoving((prev) => ({ ...prev, [productId]: true }));
    try {
      await onRemove(productId);
    } finally {
      setRemoving((prev) => ({ ...prev, [productId]: false }));
    }
  }, [onRemove]);

  const handleMoveTo = useCallback(async (toWishlistId: string) => {
    if (!moveDialogItem || !onMoveTo) return;
    await onMoveTo(moveDialogItem.productId, toWishlistId);
    setMoveDialogItem(null);
  }, [moveDialogItem, onMoveTo]);

  const handleSaveNote = useCallback(async (note: string) => {
    if (!noteDialogItem || !onUpdateNote) return;
    await onUpdateNote(noteDialogItem.id, note || null);
    setNoteDialogItem(null);
  }, [noteDialogItem, onUpdateNote]);

  if (isLoading) return <AccountSpinner />;

  if (items.length === 0) {
    return (
      <Notice
        as="h2"
        art="bag"
        title="Nothing saved here yet"
        action={
          <Button asChild size="lg">
            <Link href="/products">See the guides</Link>
          </Button>
        }
      >
        Save something from the shop and it will wait here for you.
      </Notice>
    );
  }

  return (
    <>
      <ul className="divide-y divide-border border-y-2 border-foreground">
        {items.map((item) => (
          <li
            key={item.id}
            className="grid grid-cols-[4.5rem_1fr] gap-x-4 gap-y-4 py-6 sm:grid-cols-[8rem_1fr_auto] sm:items-center sm:gap-x-6"
          >
            <Link href={`/products/${item.productId}`} tabIndex={-1} aria-hidden="true" className="sm:self-start">
              <ProductThumb title={item.product.title} image={item.product.image} className="w-full" />
            </Link>
            <div className="min-w-0">
              <h2 className="wrap-break-word font-sans text-xl font-bold leading-snug">
                <Link href={`/products/${item.productId}`} className="quiet-link">
                  {item.product.title}
                </Link>
              </h2>
              <p className="mt-1! font-bold">
                {formatPrice(item.product.salePrice || item.product.price)}
                {item.product.salePrice ? (
                  <s className="ml-2 font-normal text-muted-foreground">
                    <span className="sr-only">Was </span>
                    {formatPrice(item.product.price)}
                  </s>
                ) : null}
              </p>
              {item.note && <p className="mt-1! wrap-break-word">&ldquo;{item.note}&rdquo;</p>}
              <p className="mt-0! text-muted-foreground">Saved {formatDate(item.addedAt, 'long')}</p>
              <div className="mt-1 flex flex-wrap gap-x-5">
                {onUpdateNote && (
                  <button
                    type="button"
                    className="link tap font-semibold"
                    aria-label={`${item.note ? 'Edit note' : 'Add a note'} to ${item.product.title}`}
                    onClick={() => {
                      setNoteText(item.note || '');
                      setNoteDialogItem(item);
                    }}
                  >
                    {item.note ? 'Edit note' : 'Add a note'}
                  </button>
                )}
                {onMoveTo && otherWishlists.length > 0 && (
                  <button
                    type="button"
                    className="link tap font-semibold"
                    aria-label={`Move ${item.product.title} to another list`}
                    onClick={() => setMoveDialogItem(item)}
                  >
                    Move
                  </button>
                )}
                <button
                  type="button"
                  className="link tap font-semibold"
                  aria-label={`Remove ${item.product.title} from this list`}
                  onClick={() => handleRemove(item.productId)}
                  disabled={removing[item.productId]}
                >
                  {removing[item.productId] ? 'Removing…' : 'Remove'}
                </button>
              </div>
            </div>
            <Button
              variant="outline"
              className="max-sm:col-span-2"
              onClick={() => handleMoveToCart(item)}
              disabled={movingToCart[item.productId]}
              aria-label={`Add to cart: ${item.product.title}`}
            >
              {movingToCart[item.productId] ? 'Adding…' : 'Add to cart'}
            </Button>
          </li>
        ))}
      </ul>

      {/* Move to Wishlist Dialog */}
      <Dialog open={!!moveDialogItem} onOpenChange={(open) => !open && setMoveDialogItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move to another list</DialogTitle>
            <DialogDescription>
              Where should &ldquo;{moveDialogItem?.product.title}&rdquo; go?
            </DialogDescription>
          </DialogHeader>
          <div className="divide-y divide-border border-y-2 border-foreground">
            {otherWishlists.map((wishlist) => (
              <button
                key={wishlist.id}
                className="flex min-h-12 w-full items-center py-2 text-left text-lg font-bold underline-offset-4 hover:underline"
                onClick={() => handleMoveTo(wishlist.id)}
              >
                {wishlist.name}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Note Dialog */}
      <Dialog open={!!noteDialogItem} onOpenChange={(open) => !open && setNoteDialogItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Your note</DialogTitle>
            <DialogDescription>
              A few words about &ldquo;{noteDialogItem?.product.title}&rdquo;, for yourself.
            </DialogDescription>
          </DialogHeader>
          <textarea aria-label="Note" name="noteText" autoComplete="off"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className="input-field min-h-28 w-full resize-none rounded-md px-3 py-2"
            maxLength={500}
          />
          <DialogFooter>
            {noteDialogItem?.note && (
              <Button
                variant="ghost"
                onClick={() => handleSaveNote('')}
                className="sm:mr-auto"
              >
                Remove note
              </Button>
            )}
            <Button variant="outline" onClick={() => setNoteDialogItem(null)}>
              Cancel
            </Button>
            <Button onClick={() => handleSaveNote(noteText)}>Save note</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
