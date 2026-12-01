import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  queryRaw: vi.fn(),
  pingRedis: vi.fn(),
  loggerError: vi.fn(),
  loggerWarn: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  prisma: {
    $queryRaw: mocks.queryRaw,
  },
}));

vi.mock('@/lib/cache', () => ({
  pingRedis: mocks.pingRedis,
}));

vi.mock('@/lib/logger', () => ({
  logger: {
    error: mocks.loggerError,
    info: vi.fn(),
    warn: mocks.loggerWarn,
    debug: vi.fn(),
  },
}));

import { GET } from '@/app/api/health/route';

const launchReadyEnv = {
  VERCEL_ENV: 'production',
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: 'pk_live_x',
  RESEND_API_KEY: 're_x',
  EMAIL_FROM: 'orders@example.com',
  NEXT_PUBLIC_SUPPORT_EMAIL: 'help@example.com',
};

function stubEnv(env: Record<string, string>) {
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
}

describe('GET /api/health', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
    mocks.pingRedis.mockResolvedValue('up');
  });

  it('returns healthy status when DB check succeeds', async () => {
    mocks.queryRaw.mockResolvedValueOnce([{ ok: 1 }]);
    stubEnv(launchReadyEnv);

    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.success).toBe(true);
    expect(payload.data).toEqual({
      ok: true,
      ready: true,
      checks: { db: 'up', redis: 'up', stripe: 'live', email: 'configured' },
      warnings: [],
    });
    expect(payload.meta.durationMs).toEqual(expect.any(Number));
    expect(mocks.loggerWarn).not.toHaveBeenCalled();
  });

  it('returns unhealthy status when DB check fails', async () => {
    const error = new Error('db down');
    mocks.queryRaw.mockRejectedValueOnce(error);

    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(503);
    expect(payload.success).toBe(false);
    expect(payload.error.code).toBe('UNHEALTHY');
    expect(payload.error.message).toBe('Service unhealthy');
    expect(mocks.loggerError).toHaveBeenCalledWith('Health check failed', error);
  });

  it('stays 200 but lists what production still needs, without leaking values', async () => {
    mocks.queryRaw.mockResolvedValueOnce([{ ok: 1 }]);
    stubEnv({
      ...launchReadyEnv,
      NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: 'pk_test_value_not_to_leak',
      RESEND_API_KEY: '',
    });

    const response = await GET();
    const body = await response.text();
    const payload = JSON.parse(body);

    expect(response.status).toBe(200);
    expect(payload.data).toEqual({
      ok: true,
      ready: false,
      checks: { db: 'up', redis: 'up', stripe: 'test', email: 'missing' },
      warnings: [
        'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is a test-mode key',
        'RESEND_API_KEY is missing',
      ],
    });
    expect(body).not.toContain('value_not_to_leak');
    expect(body).not.toContain('orders@example.com');
  });

  it('stays 200 and warns when Redis is degraded', async () => {
    mocks.queryRaw.mockResolvedValueOnce([{ ok: 1 }]);
    mocks.pingRedis.mockResolvedValueOnce('degraded');
    stubEnv(launchReadyEnv);

    const response = await GET();
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data.ready).toBe(false);
    expect(payload.data.checks.redis).toBe('degraded');
    expect(payload.data.warnings).toEqual([
      'Redis is not answering PING: rate limiting has fallen back to per-instance memory',
    ]);
  });

  it('reports modes but no launch warnings outside production', async () => {
    mocks.queryRaw.mockResolvedValueOnce([{ ok: 1 }]);
    stubEnv({ VERCEL_ENV: 'preview', NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: 'pk_test_x' });

    const payload = await (await GET()).json();

    expect(payload.data.checks.stripe).toBe('test');
    expect(payload.data.warnings).toEqual([]);
    expect(payload.data.ready).toBe(true);
  });
});
