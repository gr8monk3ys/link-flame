import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * Covers lib/cache against a stubbed Upstash client: a failed command puts the
 * cache into a short cool-down instead of sending a command on every request
 * to a database that is refusing them (e.g. while Upstash throttles it).
 */

const fake = vi.hoisted(() => {
  const store = new Map<string, unknown>();
  let failing = false;
  let calls = 0;

  return {
    store,
    get calls() {
      return calls;
    },
    setFailing(value: boolean) {
      failing = value;
    },
    reset() {
      store.clear();
      failing = false;
      calls = 0;
    },
    client: {
      async get(key: string) {
        calls += 1;
        if (failing) throw new Error('Your database has been temporarily rate-limited');
        return store.has(key) ? store.get(key) : null;
      },
      async set(key: string, value: unknown) {
        calls += 1;
        if (failing) throw new Error('Your database has been temporarily rate-limited');
        store.set(key, value);
        return 'OK';
      },
      async del(key: string) {
        calls += 1;
        store.delete(key);
        return 1;
      },
    },
  };
});

vi.mock('@upstash/redis', () => ({
  Redis: class {
    constructor() {
      return fake.client as unknown as object;
    }
  },
}));

async function importCache() {
  vi.resetModules();
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://fake.upstash.io');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'fake-token');
  return import('@/lib/cache');
}

describe('Cache over Redis', () => {
  beforeEach(() => {
    fake.reset();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-01T00:00:00Z'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('reads and writes through Redis while it is healthy', async () => {
    const { getOrSetCached } = await importCache();
    const fetcher = vi.fn(async () => ['eco', 'home']);

    expect(await getOrSetCached('cache:categories', fetcher)).toEqual(['eco', 'home']);
    // The write is fire-and-forget; let it settle.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(await getOrSetCached('cache:categories', fetcher)).toEqual(['eco', 'home']);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('skips Redis during the cool-down after a failure, then tries it again', async () => {
    const { getCached, setCached, deleteCached } = await importCache();
    const { REDIS_FAILURE_COOLDOWN_MS } = await import('@/lib/redis-cooldown');

    fake.setFailing(true);
    expect(await getCached('cache:categories')).toBeNull();
    expect(fake.calls).toBe(1);

    // Cooling down: reads miss and writes are dropped without a round trip.
    fake.setFailing(false);
    expect(await getCached('cache:categories')).toBeNull();
    await setCached('cache:categories', ['eco']);
    expect(fake.calls).toBe(1);
    expect(fake.store.size).toBe(0);

    // Invalidations are never skipped.
    await deleteCached('cache:products');
    expect(fake.calls).toBe(2);

    // After the cool-down, Redis is used again.
    vi.setSystemTime(Date.now() + REDIS_FAILURE_COOLDOWN_MS + 1);
    await setCached('cache:categories', ['eco']);
    expect(await getCached('cache:categories')).toEqual(['eco']);
    expect(fake.calls).toBe(4);
  });
});
