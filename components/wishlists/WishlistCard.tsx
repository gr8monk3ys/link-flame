'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SmallLabel } from '@/components/matchbox/Matchbox';
import { ProductThumb } from '@/components/matchbox/ProductThumb';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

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
  };
}

export interface Wishlist {
  id: string;
  visibleId: string;
  name: string;
  isDefault: boolean;
  isPublic: boolean;
  shareToken: string | null;
  itemCount: number;
  items: WishlistItem[];
  createdAt: string;
  updatedAt: string;
}

interface WishlistCardProps {
  wishlist: Wishlist;
  onRename?: (id: string, newName: string) => Promise<void>;
  onTogglePublic?: (id: string, isPublic: boolean) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onShare?: (shareToken: string) => void;
}

export function WishlistCard({
  wishlist,
  onRename,
  onTogglePublic,
  onDelete,
  onShare,
}: WishlistCardProps) {
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [newName, setNewName] = useState(wishlist.name);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const previewItems = wishlist.items.slice(0, 3);
  const href = `/account/saved?wishlist=${wishlist.id}`;

  const handleRename = async () => {
    if (!newName.trim() || newName === wishlist.name) {
      setShowRenameDialog(false);
      return;
    }

    setIsSubmitting(true);
    try {
      await onRename?.(wishlist.id, newName.trim());
      setShowRenameDialog(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      await onDelete?.(wishlist.id);
      setShowDeleteDialog(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePublic = async () => {
    setIsSubmitting(true);
    try {
      await onTogglePublic?.(wishlist.id, !wishlist.isPublic);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <li className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:gap-8">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="flex w-60 shrink-0 gap-2">
          {previewItems.length === 0 ? (
            <SmallLabel art="bag" tone="yellow" className="w-20" />
          ) : (
            previewItems.map((item) => (
              <ProductThumb key={item.id} title={item.product.title} image={item.product.image} className="w-[4.5rem]" />
            ))
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <h2 className="text-card-title">
            <Link href={href} className="quiet-link wrap-break-word">
              {wishlist.name}
            </Link>
          </h2>
          <p className="mt-1! text-muted-foreground">
            {wishlist.itemCount} {wishlist.itemCount === 1 ? 'item' : 'items'},{' '}
            {wishlist.isPublic ? 'anyone with the link can see it' : 'only you can see it'}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-5">
            <button type="button" className="link tap font-semibold" onClick={handleTogglePublic} disabled={isSubmitting}>
              {wishlist.isPublic ? 'Make private' : 'Make public'}
              <span className="sr-only">: {wishlist.name}</span>
            </button>
            {wishlist.isPublic && wishlist.shareToken && (
              <button type="button" className="link tap font-semibold" onClick={() => onShare?.(wishlist.shareToken!)}>
                Copy share link
                <span className="sr-only">: {wishlist.name}</span>
              </button>
            )}
            {!wishlist.isDefault && (
              <>
                <button type="button" className="link tap font-semibold" onClick={() => setShowRenameDialog(true)}>
                  Rename
                  <span className="sr-only">: {wishlist.name}</span>
                </button>
                <button
                  type="button"
                  className="link tap font-semibold text-destructive"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  Delete
                  <span className="sr-only">: {wishlist.name}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </li>

      {/* Rename Dialog */}
      <Dialog open={showRenameDialog} onOpenChange={setShowRenameDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename this list</DialogTitle>
            <DialogDescription>
              Pick a name you will recognise.
            </DialogDescription>
          </DialogHeader>
          <Input aria-label="Wishlist name" name="newName" autoComplete="off"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRename();
            }}
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRenameDialog(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleRename} disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this list?</DialogTitle>
            <DialogDescription>
              Everything in &ldquo;{wishlist.name}&rdquo; moves to your Favorites list.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
