import { NextResponse } from 'next/server';
import { getPriceRanges } from '@/lib/products';
import { handleApiError } from '@/lib/api-response';
import { getOrSetCached, CacheKeys, CacheTTL } from '@/lib/cache';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic'

// Enable ISR with 1 hour revalidation
export const revalidate = 3600;

export async function GET() {
  try {
    // This instance's memory, then Redis, then the database (lib/cache)
    const priceRanges = await getOrSetCached(
      CacheKeys.PRICE_RANGES,
      getPriceRanges,
      CacheTTL.LONG // 1 hour
    );

    return NextResponse.json(priceRanges);
  } catch (error) {
    logger.error("Failed to fetch price ranges", error);
    return handleApiError(error);
  }
}
