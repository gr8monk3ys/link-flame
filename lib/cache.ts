/**
 * Redis caching utilities using Upstash Redis.
 *
 * This module provides data caching that:
 * - Answers `getOrSetCached` from this instance's memory first (up to 5 minutes)
 * - Uses Upstash Redis when credentials are configured
 * - Gracefully degrades to no caching when credentials are missing
 * - Supports TTL-based cache expiration
 * - Provides typed get/set operations with JSON serialization
 *
 * **Environment Variables:**
 * - `UPSTASH_REDIS_REST_URL` - Your Upstash Redis REST URL
 * - `UPSTASH_REDIS_REST_TOKEN` - Your Upstash Redis REST token
 *
 * @module lib/cache
 */

import { Redis } from "@upstash/redis";
import { logger } from "@/lib/logger";
import { createRedisCooldown } from "@/lib/redis-cooldown";

// Initialize Redis client
let redis: Redis | null = null;

if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
    // Auto-pipelining turns Upstash's own errors (rate limit, quota) into "res.map is not a function".
    enableAutoPipelining: false,
  });
}

/**
 * After a failed read or write, skip the cache for a short cool-down: reads
 * miss and go straight to the fetcher, writes are dropped. This stops every
 * request paying for a round trip to a database that is refusing commands
 * (e.g. while Upstash has rate-limited it). Deletes are still attempted so an
 * invalidation is never skipped. See `lib/redis-cooldown`.
 */
const redisCooldown = createRedisCooldown();

/**
 * In-process first tier in front of Redis for {@link getOrSetCached}.
 *
 * Catalog data (categories, price ranges) is read on most page views and
 * changes only when an admin edits a product. Answering it from this instance's
 * memory first means a warm instance sends Upstash nothing for it; Redis is
 * only asked when this instance has not seen the key recently. Entries live at
 * most `MEMORY_TTL_MAX_SECONDS`, which bounds how long another instance can
 * serve data from before an invalidation (the instance that ran the
 * invalidation drops its own copy at once).
 */
const MEMORY_TTL_MAX_SECONDS = 300;
const MEMORY_MAX_ENTRIES = 500;
const memory = new Map<string, { value: unknown; expiresAt: number }>();

function readMemory<T>(key: string): T | null {
  const entry = memory.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    memory.delete(key);
    return null;
  }
  return entry.value as T;
}

function writeMemory(key: string, value: unknown, ttlSeconds: number): void {
  if (memory.size >= MEMORY_MAX_ENTRIES && !memory.has(key)) {
    // Oldest insertion first: Map keeps insertion order.
    const oldest = memory.keys().next();
    if (!oldest.done) memory.delete(oldest.value);
  }
  memory.set(key, {
    value,
    expiresAt: Date.now() + Math.min(ttlSeconds, MEMORY_TTL_MAX_SECONDS) * 1_000,
  });
}

/**
 * Cache key prefixes for different data types
 */
export const CacheKeys = {
  PRODUCTS: "cache:products",
  PRODUCT: (id: string) => `cache:product:${id}`,
  CATEGORIES: "cache:categories",
  PRICE_RANGES: "cache:price_ranges",
  BLOG_POSTS: "cache:blog_posts",
  BLOG_POST: (slug: string) => `cache:blog_post:${slug}`,
  BLOG_CATEGORIES: "cache:blog_categories",
  BLOG_TAGS: "cache:blog_tags",
} as const;

/**
 * Default TTL values in seconds
 */
export const CacheTTL = {
  SHORT: 300,      // 5 minutes - for frequently changing data
  MEDIUM: 1800,    // 30 minutes - for product listings
  LONG: 3600,      // 1 hour - for categories, tags
  VERY_LONG: 86400, // 24 hours - for rarely changing data
} as const;

/**
 * Check if caching is available
 */
export function isCacheAvailable(): boolean {
  return redis !== null;
}

/**
 * PING the cache database for /api/health. Never throws: a throttled Upstash
 * database (HTTP 200 with an `{error}` body), a network failure or a slow reply
 * all read as "degraded", which is when rate limiting falls back to memory.
 */
export async function pingRedis(timeoutMs = 1_000): Promise<"up" | "degraded" | "missing"> {
  if (!redis) return "missing";

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Redis PING timed out after ${timeoutMs}ms`)), timeoutMs);
  });
  try {
    return (await Promise.race([redis.ping(), timeout])) === "PONG" ? "up" : "degraded";
  } catch (error) {
    logger.warn("Redis health check failed", { error: error instanceof Error ? error.message : String(error) });
    return "degraded";
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Get a cached value by key
 *
 * @param key - The cache key to retrieve
 * @returns The cached value or null if not found/expired
 */
export async function getCached<T>(key: string): Promise<T | null> {
  if (!redis || redisCooldown.isCoolingDown()) {
    return null;
  }

  try {
    const value = await redis.get<T>(key);
    redisCooldown.recordSuccess();
    return value;
  } catch (error) {
    redisCooldown.recordFailure();
    logger.error(`Cache get error for key ${key}`, error);
    return null;
  }
}

/**
 * Set a cached value with TTL
 *
 * @param key - The cache key
 * @param value - The value to cache (will be JSON serialized)
 * @param ttlSeconds - Time to live in seconds (default: 30 minutes)
 */
export async function setCached<T>(
  key: string,
  value: T,
  ttlSeconds: number = CacheTTL.MEDIUM
): Promise<void> {
  if (!redis || redisCooldown.isCoolingDown()) {
    return;
  }

  try {
    await redis.set(key, value, { ex: ttlSeconds });
    redisCooldown.recordSuccess();
  } catch (error) {
    redisCooldown.recordFailure();
    logger.error(`Cache set error for key ${key}`, error);
  }
}

/**
 * Delete a cached value
 *
 * @param key - The cache key to delete
 */
export async function deleteCached(key: string): Promise<void> {
  await deleteManyCached([key]);
}

/**
 * Delete several cached values with one Redis command (`DEL k1 k2 …` is billed
 * by Upstash as one command, not one per key).
 */
async function deleteManyCached(keys: string[]): Promise<void> {
  for (const key of keys) memory.delete(key);

  if (!redis || keys.length === 0) {
    return;
  }

  try {
    await redis.del(...keys);
  } catch (error) {
    logger.error(`Cache delete error for keys ${keys.join(", ")}`, error);
  }
}

/**
 * Delete multiple cached values by pattern
 *
 * @param pattern - The pattern to match (e.g., "cache:product:*")
 */
export async function deleteCachedByPattern(pattern: string): Promise<void> {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  const matcher = new RegExp(`^${escaped}$`);
  for (const key of memory.keys()) if (matcher.test(key)) memory.delete(key);

  if (!redis) {
    return;
  }

  try {
    // Note: SCAN is not directly available in Upstash REST API
    // Use specific key deletion instead or implement batch deletion
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    logger.error(`Cache delete by pattern error for ${pattern}`, error);
  }
}

/**
 * Get or set cached value (cache-aside pattern)
 *
 * @param key - The cache key
 * @param fetcher - Function to fetch the value if not cached
 * @param ttlSeconds - Time to live in seconds (default: 30 minutes)
 * @returns The cached or freshly fetched value
 */
export async function getOrSetCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds: number = CacheTTL.MEDIUM
): Promise<T> {
  // This instance's memory first: no Upstash command at all.
  const local = readMemory<T>(key);
  if (local !== null) {
    return local;
  }

  // Then Redis, shared across instances.
  const cached = await getCached<T>(key);
  if (cached !== null) {
    writeMemory(key, cached, ttlSeconds);
    return cached;
  }

  // Fetch fresh data
  const value = await fetcher();
  writeMemory(key, value, ttlSeconds);

  // Cache the result (fire and forget)
  setCached(key, value, ttlSeconds);

  return value;
}

/**
 * Invalidate product-related caches
 * Call this when a product is created, updated, or deleted
 */
export async function invalidateProductCaches(productId?: string): Promise<void> {
  // One DEL for all of them: one round trip and one Upstash command.
  await deleteManyCached([
    CacheKeys.PRODUCTS,
    CacheKeys.CATEGORIES,
    CacheKeys.PRICE_RANGES,
    ...(productId ? [CacheKeys.PRODUCT(productId)] : []),
  ]);
}

/**
 * Invalidate blog-related caches
 * Call this when a blog post is created, updated, or deleted
 */
export async function invalidateBlogCaches(slug?: string): Promise<void> {
  await deleteManyCached([
    CacheKeys.BLOG_POSTS,
    CacheKeys.BLOG_CATEGORIES,
    CacheKeys.BLOG_TAGS,
    ...(slug ? [CacheKeys.BLOG_POST(slug)] : []),
  ]);
}
