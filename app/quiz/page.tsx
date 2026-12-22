import { Metadata } from 'next';
import { QuizPageClient } from './quiz-page-client';

export const metadata: Metadata = {
  alternates: { canonical: '/quiz' },
  title: 'Quiz: what should you swap first?',
  description:
    'Five questions about your home, then the Link Flame guides that fit your answers. About two minutes, no account needed.',
  openGraph: {
    title: 'What should you swap first?',
    description:
      'Five questions about your home, then the Link Flame guides that fit your answers.',
    type: 'website',
  },
};

export default function QuizPage() {
  return <QuizPageClient />;
}
