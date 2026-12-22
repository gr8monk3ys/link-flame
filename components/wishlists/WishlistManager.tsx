'use client';

import dynamic from 'next/dynamic';
import { AccountSpinner, BackLink, Notice } from '@/components/account/AccountParts';
import { WishlistCard, type Wishlist } from './WishlistCard';
import { WishlistItems, type WishlistItem } from './WishlistItems';
import { ShareWishlistButton } from './ShareWishlistButton';

const CreateWishlistModal = dynamic(
  () => import('./CreateWishlistModal').then((mod) => mod.CreateWishlistModal),
  { ssr: false, loading: () => null }
);

interface WishlistManagerProps {
  wishlists: Wishlist[];
  selectedWishlistId?: string;
  onSelectWishlist: (id: string | null) => void;
  onCreateWishlist: (name: string, isPublic: boolean) => Promise<void>;
  onRenameWishlist: (id: string, newName: string) => Promise<void>;
  onTogglePublic: (id: string, isPublic: boolean) => Promise<void>;
  onDeleteWishlist: (id: string) => Promise<void>;
  onRemoveItem: (wishlistId: string, productId: string) => Promise<void>;
  onMoveToCart: (item: WishlistItem) => Promise<void>;
  onMoveItem: (fromWishlistId: string, toWishlistId: string, productId: string) => Promise<void>;
  onUpdateNote: (itemId: string, note: string | null) => Promise<void>;
  onShareLink: (shareToken: string) => void;
  isLoading?: boolean;
}

export function WishlistManager({
  wishlists,
  selectedWishlistId,
  onSelectWishlist,
  onCreateWishlist,
  onRenameWishlist,
  onTogglePublic,
  onDeleteWishlist,
  onRemoveItem,
  onMoveToCart,
  onMoveItem,
  onUpdateNote,
  onShareLink,
  isLoading = false,
}: WishlistManagerProps) {
  const selectedWishlist = wishlists.find((w) => w.id === selectedWishlistId);

  if (isLoading && wishlists.length === 0) {
    return <AccountSpinner label="Loading your wishlists…" />;
  }

  if (!selectedWishlist) {
    return (
      <div>
        <BackLink />
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <h1>Your wishlists</h1>
          {wishlists.length > 0 && <CreateWishlistModal onSubmit={onCreateWishlist} />}
        </div>
        {wishlists.length === 0 ? (
          <Notice
            as="h2"
            art="bag"
            title="No lists yet"
            className="mt-6"
            action={<CreateWishlistModal onSubmit={onCreateWishlist} />}
          >
            Make one to keep things you might buy later.
          </Notice>
        ) : (
          <ul className="mt-7 divide-y divide-border border-y-2 border-foreground">
            {wishlists.map((wishlist) => (
              <WishlistCard
                key={wishlist.id}
                wishlist={wishlist}
                onRename={onRenameWishlist}
                onTogglePublic={onTogglePublic}
                onDelete={onDeleteWishlist}
                onShare={onShareLink}
              />
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div>
      <button type="button" className="link tap mb-4 font-semibold" onClick={() => onSelectWishlist(null)}>
        Back to all wishlists
      </button>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h1 className="wrap-anywhere">{selectedWishlist.name}</h1>
        {selectedWishlist.isPublic && selectedWishlist.shareToken && (
          <ShareWishlistButton shareToken={selectedWishlist.shareToken} wishlistName={selectedWishlist.name} />
        )}
      </div>
      <div className="mt-7">
        <WishlistItems
          items={selectedWishlist.items}
          wishlists={wishlists.map((w) => ({ id: w.id, name: w.name }))}
          currentWishlistId={selectedWishlist.id}
          onRemove={(productId) => onRemoveItem(selectedWishlist.id, productId)}
          onMoveToCart={onMoveToCart}
          onMoveTo={(productId, toWishlistId) => onMoveItem(selectedWishlist.id, toWishlistId, productId)}
          onUpdateNote={onUpdateNote}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
