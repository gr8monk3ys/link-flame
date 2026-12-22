'use client';

import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AccountSpinner, SignInNeeded } from '@/components/account/AccountParts';
import { WishlistManager } from '@/components/wishlists/WishlistManager';
import { useWishlists } from '@/hooks/useWishlists';
import { useCart } from '@/lib/providers/CartProvider';
import { toast } from 'sonner';
import type { WishlistItem } from '@/components/wishlists/WishlistCard';

export default function SavedItemsClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedWishlistId = searchParams.get('wishlist') || undefined;

  const {
    wishlists,
    isLoading,
    createWishlist,
    renameWishlist,
    toggleWishlistPublic,
    deleteWishlist,
    removeFromWishlist,
    moveToWishlist,
    updateWishlistItemNote,
  } = useWishlists();

  const { addItemToCart } = useCart();

  const isAuthLoaded = status !== 'loading';
  const isSignedIn = !!session;

  if (!isAuthLoaded) return <AccountSpinner />;
  if (!isSignedIn) return <SignInNeeded to="see your wishlists" callbackUrl="/account/saved" />;

  const handleSelectWishlist = (id: string | null) => {
    if (id) {
      router.push(`/account/saved?wishlist=${id}`);
    } else {
      router.push('/account/saved');
    }
  };

  const handleCreateWishlist = async (name: string, isPublic: boolean) => {
    await createWishlist(name, isPublic);
  };

  const handleRenameWishlist = async (id: string, newName: string) => {
    await renameWishlist(id, newName);
  };

  const handleTogglePublic = async (id: string, isPublic: boolean) => {
    await toggleWishlistPublic(id, isPublic);
  };

  const handleDeleteWishlist = async (id: string) => {
    await deleteWishlist(id);
    // If we were viewing the deleted wishlist, go back to the list
    if (selectedWishlistId === id) {
      router.push('/account/saved');
    }
  };

  const handleRemoveItem = async (wishlistId: string, productId: string) => {
    await removeFromWishlist(wishlistId, productId);
  };

  const handleMoveToCart = async (item: WishlistItem) => {
    await addItemToCart({
      id: item.productId,
      title: item.product.title,
      price: item.product.salePrice || item.product.price,
      image: item.product.image,
      quantity: 1,
    });
    // addItemToCart shows its own success or error toast.
  };

  const handleMoveItem = async (
    fromWishlistId: string,
    toWishlistId: string,
    productId: string
  ) => {
    await moveToWishlist(fromWishlistId, toWishlistId, productId);
  };

  const handleUpdateNote = async (itemId: string, note: string | null) => {
    await updateWishlistItemNote(itemId, note);
  };

  const handleShareLink = (shareToken: string) => {
    const shareUrl = `${window.location.origin}/wishlists/shared/${shareToken}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Share link copied');
  };

  return (
    <div className="pb-20">
      <WishlistManager
        wishlists={wishlists}
        selectedWishlistId={selectedWishlistId}
        onSelectWishlist={handleSelectWishlist}
        onCreateWishlist={handleCreateWishlist}
        onRenameWishlist={handleRenameWishlist}
        onTogglePublic={handleTogglePublic}
        onDeleteWishlist={handleDeleteWishlist}
        onRemoveItem={handleRemoveItem}
        onMoveToCart={handleMoveToCart}
        onMoveItem={handleMoveItem}
        onUpdateNote={handleUpdateNote}
        onShareLink={handleShareLink}
        isLoading={isLoading}
      />
    </div>
  );
}
