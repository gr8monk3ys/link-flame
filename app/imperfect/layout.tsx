import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { redirectWhenNothingForSale } from '@/lib/store-closed';

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: 'Perfectly Imperfect',
  description: 'Things we sell for less because something small is wrong with them, with what is wrong written next to each one.',
  alternates: { canonical: '/imperfect' },
};

export const dynamic = 'force-dynamic';

export default async function ImperfectLayout({ children }: { children: ReactNode }) {
  await redirectWhenNothingForSale();
  return children;
}
