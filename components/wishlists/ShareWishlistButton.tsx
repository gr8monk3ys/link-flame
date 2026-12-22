'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface ShareWishlistButtonProps {
  shareToken: string;
  wishlistName: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export function ShareWishlistButton({
  shareToken,
  wishlistName,
  variant = 'outline',
  size = 'default',
}: ShareWishlistButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/wishlists/shared/${shareToken}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Couldn’t copy the link. Select it and copy it manually.');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${wishlistName} - Wishlist`,
          text: `Check out my wishlist: ${wishlistName}`,
          url: shareUrl,
        });
      } catch (error) {
        // User cancelled or share failed, fallback to copy
        if ((error as Error).name !== 'AbortError') {
          handleCopy();
        }
      }
    } else {
      setIsOpen(true);
    }
  };

  return (
    <>
      <Button variant={variant} size={size} onClick={handleShare}>
        Share this list
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Share this list</DialogTitle>
            <DialogDescription>
              Anyone with this link can see &ldquo;{wishlistName}&rdquo;.
            </DialogDescription>
          </DialogHeader>

          <Input
            aria-label="Share link"
            translate="no"
            name="shareUrl"
            autoComplete="off"
            spellCheck={false}
            value={shareUrl}
            readOnly
          />
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleCopy}>{copied ? 'Copied' : 'Copy link'}</Button>
            <Button variant="outline" asChild>
              <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                Preview
              </a>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
