import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: 'Perfectly Imperfect',
  description: 'Things we sell for less because something small is wrong with them, with what is wrong written next to each one.',
  alternates: { canonical: '/imperfect' },
};

export default function ImperfectLayout({ children }: { children: ReactNode }) {
  return children;
}
