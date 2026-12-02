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

const TOKEN = 'health-token-0123456789abcdef';

function stubEnv(env: Record<string, string>) {
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
}

function request(token?: string) {
  return new Request('https://shop.example/api/health', {
    headers: token === undefined ? {} : { authorization: `Bearer ${token}` },
  });
}

describe('GET /api/health', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
    mocks.pingRedis.mockResolvedValue('up');
    vi.stubEnv('HEALTH_CHECK_TOKEN', TOKEN);
  });

  it('returns healthy status when DB check succeeds', async () => {
    mocks.queryRaw.mockResolvedValueOnce([{ ok: 1 }]);
    stubEnv(launchReadyEnv);

    const response = await GET(request(TOKEN));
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

    const response = await GET(request(TOKEN));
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

    const response = await GET(request(TOKEN));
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

    const response = await GET(request(TOKEN));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data.ready).toBe(false);
    expect(payload.data.checks.redis).toBe('degraded');
    expect(payload.data.warnings).toEqual([
      'Redis is not answering PING: rate limiting has fallen back to per-instance memory',
    ]);
    expect(mocks.loggerWarn).toHaveBeenCalledWith('Health check has warnings', {
      warnings: payload.data.warnings,
    });
  });

  it('reports modes but no launch warnings outside production', async () => {
    mocks.queryRaw.mockResolvedValueOnce([{ ok: 1 }]);
    stubEnv({ VERCEL_ENV: 'preview', NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: 'pk_test_x' });

    const payload = await (await GET(request(TOKEN))).json();

    expect(payload.data.checks.stripe).toBe('test');
    expect(payload.data.warnings).toEqual([]);
    expect(payload.data.ready).toBe(true);
  });

  describe('without a valid token', () => {
    const publicBody = { ok: true, checks: { db: 'up' } };

    beforeEach(() => {
      mocks.queryRaw.mockResolvedValue([{ ok: 1 }]);
      mocks.pingRedis.mockResolvedValue('degraded');
      stubEnv({ ...launchReadyEnv, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: 'pk_test_x' });
    });

    it.each([
      ['no Authorization header', undefined],
      ['a wrong token', 'health-token-0123456789abcdeX'],
      ['a token of another length', 'short'],
    ])('returns liveness only with %s', async (_label, token) => {
      const response = await GET(request(token));
      const payload = await response.json();

      expect(response.status).toBe(200);
      expect(payload.data).toEqual(publicBody);
    });

    it('returns liveness only when HEALTH_CHECK_TOKEN is unset, even to an empty bearer', async () => {
      vi.stubEnv('HEALTH_CHECK_TOKEN', '');

      for (const token of [undefined, '', TOKEN]) {
        const payload = await (await GET(request(token))).json();
        expect(payload.data).toEqual(publicBody);
      }
    });

    it('still returns 503 when the database is down', async () => {
      mocks.queryRaw.mockRejectedValueOnce(new Error('db down'));

      const response = await GET(request());

      expect(response.status).toBe(503);
      expect(mocks.pingRedis).not.toHaveBeenCalled();
    });

    it('never pings Redis, logs nothing and returns no timing', async () => {
      const response = await GET(request('wrong'));
      const payload = await response.json();

      expect(mocks.pingRedis).not.toHaveBeenCalled();
      expect(mocks.loggerWarn).not.toHaveBeenCalled();
      expect(payload.meta).not.toHaveProperty('durationMs');
      expect([...response.headers.keys()].filter((h) => /timing|duration/i.test(h))).toEqual([]);
    });
  });
});
