import type { Metadata } from 'next';
import CartPageClient from './CartPageClient';

export const metadata: Metadata = {
  title: 'Cart',
  description: 'Review your cart, adjust quantities, and proceed to checkout.',
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return <CartPageClient />;
}
