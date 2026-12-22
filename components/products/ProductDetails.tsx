"use client";

import Image from 'next/image';
import { Fragment, useState, useCallback } from 'react';
import { useCart } from "@/lib/providers/CartProvider";
import { toast } from 'sonner';
import { ProductReviews } from '@/components/products/product-reviews';
import { VariantSelector, ProductVariant } from '@/components/products/variant-selector';
import { SubscribeOption } from '@/components/subscriptions/SubscribeOption';
import { SubscriptionFrequency } from '@/lib/subscriptions';
import { ImperfectBadge, ImperfectSavingsBadge } from '@/components/imperfect/ImperfectBadge';
import { ImperfectReason } from '@/components/imperfect/ImperfectReason';
import { EcoImpactCard } from '@/components/sustainability/EcoImpactCard';
import { CertificationBadgesFull, type Certification } from '@/components/sustainability/CertificationBadges';
import { ValueBadgeList } from '@/components/filters/ValueBadge';
import { Matchbox } from '@/components/matchbox/Matchbox';
import { labelTitle, productLabel } from '@/components/matchbox/labels';
import { Button } from '@/components/ui/button';
import { formatNumber, formatPrice } from "@/lib/utils";

interface ProductValue {
  id: string;
  name: string;
  slug: string;
  iconName?: string | null;
}

export interface ProductDetailsProps {
  product: {
    id: string;
    title: string;
    description: string | null;
    price: number;
    salePrice?: number | null;
    image: string;
    inventory: number;
    fulfillment?: string | null;
    hasVariants: boolean;
    isSubscribable?: boolean;
    variants: ProductVariant[];
    reviewCount: number;
    // Imperfect product fields
    isImperfect?: boolean;
    imperfectReason?: string | null;
    imperfectDiscount?: number | null;
    // Sustainability fields
    isPlasticFree?: boolean;
    isVegan?: boolean;
    isCrueltyFree?: boolean;
    isOrganicCertified?: boolean;
    carbonFootprintGrams?: number | null;
    certifications?: Array<{
      certification: Certification;
    }>;
    // Shop by Values
    values?: ProductValue[];
  };
  averageRating: number | null;
}

const LOW_STOCK_THRESHOLD = 5;

/** Only worth a line when it changes what you do: gone, or nearly gone. */
function stockNote(inventory: number): string | null {
  if (inventory <= 0) return 'Out of stock';
  if (inventory <= LOW_STOCK_THRESHOLD) return `${inventory} left`;
  return null;
}

/**
 * Guide descriptions are written as paragraphs: what it is, then "Inside: a,
 * b and c.", then the format line. Reading those two out of the prose lets the
 * page set the contents as a list and put the format beside the button.
 */
export function readDescription(description: string | null) {
  const paragraphs = (description ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const inside = paragraphs.find((p) => p.startsWith('Inside: '));
  const format = paragraphs.find((p) => /^PDF, /.test(p));
  // Anything after the list's full stop is ordinary prose again.
  const [list = '', ...rest] = inside?.slice('Inside: '.length).split(/\.(?:\s+|$)/) ?? [];
  const after = rest.filter(Boolean).map((sentence) => `${sentence.replace(/\.$/, '')}.`).join(' ');
  const contents = list
    ? list
        .split(/, and |, | and (?=an? )/)
        .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
    : [];
  return {
    intro: [...paragraphs.filter((p) => p !== inside && p !== format), after].filter(Boolean),
    contents,
    format,
  };
}

export default function ProductDetails({ product, averageRating }: ProductDetailsProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(() => {
    if (product.hasVariants && product.variants.length > 0) {
      return product.variants.find(v => v.isDefault) || product.variants[0] || null;
    }
    return null;
  });
  const [isSubscription, setIsSubscription] = useState(false);
  const [subscriptionFrequency, setSubscriptionFrequency] = useState<SubscriptionFrequency | null>(null);

  const handleVariantChange = useCallback((variant: ProductVariant) => {
    setSelectedVariant(variant);
  }, []);

  const handleSubscriptionChange = useCallback((subscription: boolean, frequency: SubscriptionFrequency | null) => {
    setIsSubscription(subscription);
    setSubscriptionFrequency(frequency);
  }, []);

  // Compute display values based on selected variant
  const displayPrice = selectedVariant?.salePrice ?? selectedVariant?.price ?? product?.salePrice ?? product?.price ?? 0;
  const displayImage = selectedVariant?.image ?? product?.image ?? '';
  const displayInventory = selectedVariant?.inventory ?? product?.inventory ?? 0;

  const isGuide = product.fulfillment === 'digital';
  const { intro, contents, format } = readDescription(product.description);
  const imperfectPrice =
    product.isImperfect && product.imperfectDiscount
      ? displayPrice * (1 - product.imperfectDiscount / 100)
      : null;
  const listPrice = selectedVariant?.price ?? product.price;
  const stock = isGuide ? null : stockNote(displayInventory);

  return (
    <div className="pb-20">
      <div className="grid *:min-w-0 items-start gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        {isGuide ? (
          <div className="bleed bg-muted py-10 sm:mx-0 sm:rounded-md sm:px-10 sm:py-14 lg:sticky lg:top-24">
            <Matchbox
              {...productLabel(product.title)}
              title={labelTitle(product.title)}
              bottom={format?.split(', ').slice(0, 2).join(', ').replace(/\.$/, '') ?? 'PDF guide'}
              open={20}
            />
          </div>
        ) : (
          <Image
            src={displayImage}
            alt={product.title}
            className="aspect-3/2 w-full rounded-md object-cover lg:sticky lg:top-24"
            width={900}
            height={600}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        )}

        <div>
          {product.isImperfect && product.imperfectDiscount && (
            <div className="mb-4">
              <ImperfectBadge discountPercent={product.imperfectDiscount} />
            </div>
          )}

          <h1>
            {product.title.split(' ').map((word, i) => (
              // Keep "One-Swap" on one line; a break at its hyphen reads badly.
              // The space stays outside, so the title still breaks between words.
              <Fragment key={i}>
                {i > 0 && ' '}
                <span className="whitespace-nowrap">{word}</span>
              </Fragment>
            ))}
          </h1>

          <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p data-voice="display" className="font-display text-5xl leading-none text-primary">
              {formatPrice(imperfectPrice ?? displayPrice)}
            </p>
            {(imperfectPrice !== null || listPrice > displayPrice) && (
              <s className="text-xl text-muted-foreground">
                {formatPrice(imperfectPrice !== null ? displayPrice : listPrice)}
              </s>
            )}
            {stock && <p className="mt-0! font-bold text-destructive">{stock}</p>}
          </div>
          {imperfectPrice !== null && (
            <div className="mt-2">
              <ImperfectSavingsBadge originalPrice={displayPrice} imperfectPrice={imperfectPrice} />
            </div>
          )}

          {averageRating && (
            <a href="#reviews" className="link tap mt-3 font-semibold">
              {formatNumber(averageRating, 1)} out of 5 from {product.reviewCount}{' '}
              {product.reviewCount === 1 ? 'review' : 'reviews'}
            </a>
          )}

          {product.isImperfect && product.imperfectReason && (
            <div className="mt-4">
              <ImperfectReason reason={product.imperfectReason} />
            </div>
          )}

          {product.hasVariants && product.variants.length > 0 && (
            <div className="mt-6">
              <VariantSelector
                variants={product.variants}
                selectedVariant={selectedVariant}
                onVariantChange={handleVariantChange}
                basePrice={product.price}
                baseImage={product.image}
              />
            </div>
          )}

          <SubscribeOption
            originalPrice={displayPrice}
            productTitle={product.title}
            isSubscribable={product.isSubscribable !== false}
            onSubscriptionChange={handleSubscriptionChange}
          />

          <div className="mt-7">
            <AddToCartButton
              product={product}
              inventory={displayInventory}
              selectedVariant={selectedVariant}
              displayPrice={displayPrice}
              displayImage={displayImage}
              isSubscription={isSubscription}
              subscriptionFrequency={subscriptionFrequency}
            />
          </div>
          {isGuide && (
            <p className="mt-4! text-muted-foreground">
              Download it as soon as you pay. {format}
            </p>
          )}

          <h2 className="sr-only">About this product</h2>
          <div className="mt-8 border-t-2 border-foreground pt-6 text-lg">
            {intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {contents.length > 0 && (
            <>
              <h2 className="mt-9 text-card-title">What is inside</h2>
              <ul className="mt-3 space-y-2.5">
                {contents.map((item) => (
                  <li key={item} className="grid grid-cols-[1.75rem_1fr] items-baseline">
                    <svg viewBox="0 0 20 8" aria-hidden="true" className="w-5">
                      <rect x="5" y="2.75" width="15" height="2.5" className="fill-input" />
                      <rect width="8" height="8" rx="4" className="fill-match dark:fill-sulphur" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </>
          )}

          <div className="mt-8 space-y-6 empty:hidden">
            <EcoImpactCard
              carbonFootprintGrams={product.carbonFootprintGrams}
              isPlasticFree={product.isPlasticFree}
              isVegan={product.isVegan}
              isCrueltyFree={product.isCrueltyFree}
              isOrganicCertified={product.isOrganicCertified}
            />
            {product.certifications && product.certifications.length > 0 && (
              <CertificationBadgesFull
                certifications={product.certifications.map(pc => pc.certification)}
              />
            )}
            {product.values && product.values.length > 0 && (
              <ValueBadgeList values={product.values} maxDisplay={12} />
            )}
          </div>
        </div>
      </div>

      <section id="reviews" aria-labelledby="reviews-heading" className="mt-20 scroll-mt-28 border-t-2 border-foreground pt-10">
        <ProductReviews productId={product.id} />
      </section>
    </div>
  );
}

interface AddToCartButtonProps {
  product: ProductDetailsProps['product'];
  inventory: number;
  selectedVariant: ProductVariant | null;
  displayPrice: number;
  displayImage: string;
  isSubscription?: boolean;
  subscriptionFrequency?: SubscriptionFrequency | null;
}

function AddToCartButton({
  product,
  inventory,
  selectedVariant,
  displayPrice,
  displayImage,
  isSubscription = false,
  subscriptionFrequency = null,
}: AddToCartButtonProps) {
  const { addItemToCart } = useCart();
  const [isLoading, setIsLoading] = useState(false);

  const isOutOfStock = inventory <= 0;
  const needsVariant = product.hasVariants && !selectedVariant;

  const handleAddToCart = async () => {
    if (isOutOfStock) {
      toast.error("This product is out of stock");
      return;
    }

    if (needsVariant) {
      toast.error("Please select a size/color option");
      return;
    }

    setIsLoading(true);
    try {
      // Build variant description for display
      let variantDescription = '';
      if (selectedVariant) {
        const parts = [
          selectedVariant.size,
          selectedVariant.color,
          selectedVariant.material,
        ].filter(Boolean);
        if (parts.length > 0) {
          variantDescription = ' (' + parts.join(', ') + ')';
        }
      }

      // Handle subscription purchase
      if (isSubscription && subscriptionFrequency) {
        const csrfResponse = await fetch('/api/csrf', { cache: 'no-store' });
        const csrfData = await csrfResponse.json();
        const csrfToken = typeof csrfData?.token === 'string' ? csrfData.token : null;

        const response = await fetch('/api/subscriptions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}),
          },
          body: JSON.stringify({
            frequency: subscriptionFrequency,
            items: [{
              productId: product.id,
              variantId: selectedVariant?.id || null,
              quantity: 1,
            }],
          }),
        });

        const responseData = await response.json();

        if (!response.ok) {
          throw new Error(responseData.error?.message || 'Failed to create subscription');
        }

        const sessionUrl =
          responseData?.data?.sessionUrl || responseData?.sessionUrl;
        if (!sessionUrl) {
          throw new Error('Stripe checkout URL is missing');
        }

        window.location.href = sessionUrl;
        return;
      }

      // Regular add to cart
      await addItemToCart({
        id: product.id,
        title: product.title + variantDescription,
        price: displayPrice,
        image: displayImage,
        quantity: 1,
        variantId: selectedVariant?.id || null,
        variant: selectedVariant ? {
          id: selectedVariant.id,
          sku: selectedVariant.sku,
          size: selectedVariant.size,
          color: selectedVariant.color,
          colorCode: selectedVariant.colorCode,
          material: selectedVariant.material,
        } : null,
      });
      toast.success(`${product.title} added to cart`);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Error:", error);
      }
      toast.error(error instanceof Error ? error.message : "That did not work. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isOutOfStock || needsVariant) {
    return (
      <Button type="button" size="lg" disabled className="w-full sm:w-72">
        {isOutOfStock ? 'Out of stock' : 'Choose an option first'}
      </Button>
    );
  }

  const buttonText = isLoading
    ? (isSubscription ? 'Creating subscription…' : 'Adding…')
    : (isSubscription ? 'Subscribe & Save' : 'Add to cart');

  return (
    <Button type="button" size="lg" onClick={handleAddToCart} disabled={isLoading} className="w-full sm:w-72">
      {buttonText}
    </Button>
  );
}
