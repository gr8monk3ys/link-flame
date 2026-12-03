/**
 * A short per-process cool-down for Upstash Redis calls after a failure.
 *
 * `lib/rate-limit` and `lib/cache` already degrade when an Upstash command
 * throws (in-memory limiter, uncached read), but they still sent the command
 * first on every request. While Upstash is throttling the database ("Your
 * database has been temporarily rate-limited") that is a wasted round trip per
 * request, and more traffic against a quota that is already exhausted. After a
 * failure, callers skip Redis for `cooldownMs`, then try it again.
 *
 * Per process, not shared across serverless instances, and it does not need to
 * be: each instance only needs to stop paying for its own failed round trips.
 *
 * @module lib/redis-cooldown
 */

/** How long to skip Redis after a failed command. */
export const REDIS_FAILURE_COOLDOWN_MS = 30_000;

export interface RedisCooldown {
  /** True while Redis should be skipped because a recent command failed. */
  isCoolingDown(): boolean;
  /** Record a failed command; Redis is skipped until the cool-down ends. */
  recordFailure(): void;
  /** Record a successful command. */
  recordSuccess(): void;
}

export function createRedisCooldown(
  cooldownMs: number = REDIS_FAILURE_COOLDOWN_MS
): RedisCooldown {
  let retryAt = 0;

  return {
    isCoolingDown() {
      return Date.now() < retryAt;
    },
    recordFailure() {
      retryAt = Date.now() + cooldownMs;
    },
    recordSuccess() {
      retryAt = 0;
    },
  };
}
