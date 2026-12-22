import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { QuizResults } from '@/components/quiz/QuizResults';
import { forSaleWhere } from '@/lib/fulfillment';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cache } from 'react';

// generateMetadata and the page both need this row; React.cache runs the
// query once per request (react-best-practices 3.9).
const getQuizResponse = cache((visibleId: string) =>
  prisma.quizResponse.findUnique({ where: { visibleId } })
);

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

interface QuizResultsPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: QuizResultsPageProps): Promise<Metadata> {
  const { id } = await params;

  const result = await getQuizResponse(id);

  if (!result) {
    return {
      title: 'Quiz results not found',
    };
  }

  return {
    title: 'The guides that fit my home',
    description:
      'Quiz results from Link Flame: the guides that fit these answers, best match first.',
    openGraph: {
      title: 'The guides that fit my home',
      description:
        'Quiz results from Link Flame, best match first.',
      type: 'website',
    },
  };
}

export default async function QuizResultsPage({ params }: QuizResultsPageProps) {
  const { id } = await params;

  // Fetch the quiz response (deduplicated with generateMetadata's lookup)
  const result = await getQuizResponse(id);

  if (!result) {
    notFound();
  }

  // Parse recommended product IDs
  const recommendedProductIds = JSON.parse(result.recommendedProductIds) as string[];

  // Fetch recommended products
  const products = await prisma.product.findMany({
    where: {
      ...forSaleWhere(),
      id: { in: recommendedProductIds },
    },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      salePrice: true,
      image: true,
      category: true,
      inventory: true,
    },
  });

  const { q1 } = JSON.parse(result.responses) as Record<string, unknown>;

  // Sort products to match the original recommendation order
  const orderedProducts = recommendedProductIds
    .map((pid) => products.find((p) => p.id === pid))
    .filter((p): p is NonNullable<typeof p> => p !== undefined)
    .map((p) => ({
      ...p,
      price: Number(p.price),
      salePrice: p.salePrice ? Number(p.salePrice) : null,
    }));

  return (
    <div className="mx-auto w-full max-w-3xl pb-20 pt-4 sm:pt-10">
      <QuizResults visibleId={id} products={orderedProducts} area={typeof q1 === 'string' ? q1 : undefined} showShareButton={true} />
      <Button asChild size="lg" className="mt-10">
        <Link href="/quiz">Take the quiz yourself</Link>
      </Button>
    </div>
  );
}
