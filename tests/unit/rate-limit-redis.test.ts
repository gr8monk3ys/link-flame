import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

/**
 * Covers the Redis-backed path of lib/rate-limit, which is the one production
 * actually uses. The module builds its Upstash client at import time from the
 * environment, so each test stubs the env, resets the module registry and
 * re-imports.
 */

const fake = vi.hoisted(() => {
  const values = new Map<string, number>();
  const expiries = new Map<string, number>();
  let failing = false;
  let incrCalls = 0;
  let pttlCalls = 0;

  return {
    values,
    expiries,
    get incrCalls() {
      return incrCalls;
    },
    get pttlCalls() {
      return pttlCalls;
    },
    setFailing(value: boolean) {
      failing = value;
    },
    reset() {
      values.clear();
      expiries.clear();
      failing = false;
      incrCalls = 0;
      pttlCalls = 0;
    },
    client: {
      async incr(key: string) {
        incrCalls += 1;
        if (failing) throw new Error('upstash down');
        const next = (values.get(key) ?? 0) + 1;
        values.set(key, next);
        return next;
      },
      async pexpire(key: string, ms: number) {
        if (failing) throw new Error('upstash down');
        expiries.set(key, Date.now() + ms);
        return 1;
      },
      async pttl(key: string) {
        pttlCalls += 1;
        if (failing) throw new Error('upstash down');
        const expiresAt = expiries.get(key);
        if (expiresAt === undefined) return -1;
        return expiresAt - Date.now();
      },
      async del(key: string) {
        values.delete(key);
        expiries.delete(key);
        return 1;
      },
    },
  };
});

const configs = vi.hoisted(() => [] as Array<Record<string, unknown>>);

vi.mock('@upstash/redis', () => ({
  Redis: class {
    constructor(config: Record<string, unknown>) {
      configs.push(config);
      return fake.client as unknown as object;
    }
  },
}));

async function importRateLimit() {
  vi.resetModules();
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://fake.upstash.io');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'fake-token');
  return import('@/lib/rate-limit');
}

describe('Rate limiting over Redis', () => {
  beforeEach(() => {
    fake.reset();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('builds its Upstash clients without auto-pipelining', async () => {
    // Auto-pipelining hides Upstash's own error: a throttled database answers
    // 200 with {"error": "..."} and the pipeline then fails on `res.map`.
    configs.length = 0;
    await importRateLimit();
    await import('@/lib/cache');

    expect(configs).toHaveLength(2);
    for (const config of configs) {
      expect(config.enableAutoPipelining).toBe(false);
    }
  });

  it('counts requests under the versioned key prefix', async () => {
    const { checkRateLimit } = await importRateLimit();

    await checkRateLimit('ip:203.0.113.9');

    expect([...fake.values.keys()]).toEqual([
      'linkflame:ratelimit:v2:standard:ip:203.0.113.9',
    ]);
  });

  it('keeps the standard and strict buckets in separate keys', async () => {
    const { checkRateLimit, checkStrictRateLimit } = await importRateLimit();

    await checkRateLimit('ip:203.0.113.9');
    await checkStrictRateLimit('ip:203.0.113.9');

    expect([...fake.values.keys()].sort()).toEqual([
      'linkflame:ratelimit:v2:standard:ip:203.0.113.9',
      'linkflame:ratelimit:v2:strict:ip:203.0.113.9',
    ]);
  });

  it('blocks once the strict limit is exceeded', async () => {
    const { checkStrictRateLimit } = await importRateLimit();

    for (let i = 0; i < 5; i += 1) {
      expect((await checkStrictRateLimit('ip:198.51.100.4')).success).toBe(true);
    }

    const blocked = await checkStrictRateLimit('ip:198.51.100.4');
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.limit).toBe(5);
  });

  it('falls back to the in-memory limiter when Redis is unreachable', async () => {
    const { checkStrictRateLimit } = await importRateLimit();

    fake.setFailing(true);

    // Still limited, just per-instance: the request is answered rather than
    // becoming a 500, and the ceiling is still enforced.
    for (let i = 0; i < 5; i += 1) {
      expect((await checkStrictRateLimit('ip:192.0.2.44')).success).toBe(true);
    }
    expect((await checkStrictRateLimit('ip:192.0.2.44')).success).toBe(false);
    expect(fake.values.size).toBe(0);
  });

  it('falls back to the in-memory limiter for the standard bucket when Redis is unreachable', async () => {
    const { checkRateLimit } = await importRateLimit();

    fake.setFailing(true);

    // Same contract as the strict bucket: the standard ceiling (10 per 10s)
    // is still enforced from the in-memory limiter, no request becomes a 500,
    // and nothing is written to Redis while it is down.
    for (let i = 0; i < 10; i += 1) {
      expect((await checkRateLimit('ip:192.0.2.45')).success).toBe(true);
    }
    const blocked = await checkRateLimit('ip:192.0.2.45');
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.limit).toBe(10);
    expect(fake.values.size).toBe(0);
  });

  it('logs the Redis failure once per bucket and keeps serving', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-01T00:00:00Z'));
    const { checkRateLimit, checkStrictRateLimit } = await importRateLimit();
    const { REDIS_FAILURE_COOLDOWN_MS } = await import('@/lib/redis-cooldown');
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    fake.setFailing(true);

    await checkRateLimit('ip:192.0.2.46');
    await checkRateLimit('ip:192.0.2.46');
    // Past the cool-down, so the strict bucket reaches Redis and fails too.
    vi.setSystemTime(Date.now() + REDIS_FAILURE_COOLDOWN_MS + 1);
    await checkStrictRateLimit('ip:192.0.2.46');
    vi.setSystemTime(Date.now() + REDIS_FAILURE_COOLDOWN_MS + 1);
    await checkStrictRateLimit('ip:192.0.2.46');

    const messages = errorSpy.mock.calls.map((call) => String(call[0]));
    expect(messages.filter((m) => m.includes('(standard) failed'))).toHaveLength(1);
    expect(messages.filter((m) => m.includes('(strict) failed'))).toHaveLength(1);
  });

  it('skips Redis during the cool-down after a failure, then tries it again', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-01T00:00:00Z'));
    const { checkRateLimit, checkStrictRateLimit } = await importRateLimit();
    const { REDIS_FAILURE_COOLDOWN_MS } = await import('@/lib/redis-cooldown');

    // Upstash throttling the database: the first command fails...
    fake.setFailing(true);
    expect((await checkRateLimit('ip:192.0.2.47')).success).toBe(true);
    expect(fake.incrCalls).toBe(1);

    // ...and for the cool-down neither bucket sends another command, while the
    // in-memory limiter keeps answering.
    fake.setFailing(false);
    for (let i = 0; i < 4; i += 1) {
      expect((await checkRateLimit('ip:192.0.2.47')).success).toBe(true);
      expect((await checkStrictRateLimit('ip:192.0.2.47')).success).toBe(true);
    }
    expect(fake.incrCalls).toBe(1);
    expect(fake.values.size).toBe(0);

    // Once the cool-down ends, Redis is used again.
    vi.setSystemTime(Date.now() + REDIS_FAILURE_COOLDOWN_MS + 1);
    expect((await checkRateLimit('ip:192.0.2.47')).success).toBe(true);
    expect(fake.incrCalls).toBe(2);
    expect([...fake.values.keys()]).toEqual([
      'linkflame:ratelimit:v2:standard:ip:192.0.2.47',
    ]);
  });

  it('reads a window\'s expiry from Redis at most once per process', async () => {
    const { checkRateLimit } = await importRateLimit();

    for (let i = 0; i < 5; i += 1) {
      expect((await checkRateLimit('ip:198.51.100.20')).success).toBe(true);
    }

    // One INCR per request is the floor; the TTL of a fixed window never
    // changes, so it is not fetched again for every request.
    expect(fake.incrCalls).toBe(5);
    expect(fake.pttlCalls).toBeLessThanOrEqual(1);
  });

  it('refuses a caller already over the limit without asking Redis again', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-01T00:00:00Z'));
    const { checkStrictRateLimit } = await importRateLimit();

    for (let i = 0; i < 5; i += 1) {
      expect((await checkStrictRateLimit('ip:198.51.100.21')).success).toBe(true);
    }
    const first = await checkStrictRateLimit('ip:198.51.100.21');
    expect(first.success).toBe(false);
    expect(fake.incrCalls).toBe(6);

    // Still refused, same reset, and no more Upstash commands.
    for (let i = 0; i < 20; i += 1) {
      const again = await checkStrictRateLimit('ip:198.51.100.21');
      expect(again.success).toBe(false);
      expect(again.remaining).toBe(0);
      expect(again.reset).toBe(first.reset);
    }
    expect(fake.incrCalls).toBe(6);

    // Another caller is unaffected.
    expect((await checkStrictRateLimit('ip:198.51.100.22')).success).toBe(true);
    expect(fake.incrCalls).toBe(7);

    // After the window resets, Redis decides again.
    vi.setSystemTime(first.reset + 1);
    await checkStrictRateLimit('ip:198.51.100.21');
    expect(fake.incrCalls).toBe(8);
  });

  it('limits public catalog reads in memory without any Redis command', async () => {
    const { checkPublicReadRateLimit } = await importRateLimit();

    for (let i = 0; i < 10; i += 1) {
      expect((await checkPublicReadRateLimit('products:ip:198.51.100.30')).success).toBe(true);
    }
    const blocked = await checkPublicReadRateLimit('products:ip:198.51.100.30');
    expect(blocked.success).toBe(false);
    expect(blocked.limit).toBe(10);

    expect(fake.incrCalls).toBe(0);
    expect(fake.pttlCalls).toBe(0);
    expect(fake.values.size).toBe(0);
  });
});
