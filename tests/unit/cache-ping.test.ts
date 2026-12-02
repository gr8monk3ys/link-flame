import { afterEach, describe, expect, it, vi } from 'vitest'

// Drives the real @upstash/redis client against a stubbed fetch, so the
// throttled case is exactly what Upstash sends: HTTP 200 with an {error} body.
async function importCache(fetchImpl: () => Promise<Response>) {
  vi.resetModules()
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://fake.upstash.io')
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'fake-token')
  vi.stubGlobal('fetch', vi.fn(fetchImpl))
  return import('@/lib/cache')
}

const json = (body: unknown) => async () => Response.json(body, { status: 200 })

describe('pingRedis', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('is up when Redis answers PONG', async () => {
    const { pingRedis } = await importCache(json({ result: 'PONG' }))
    expect(await pingRedis()).toBe('up')
  })

  it('is degraded when Upstash is throttling (200 with an error body)', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { pingRedis } = await importCache(json({ error: 'ERR max requests limit exceeded' }))
    expect(await pingRedis()).toBe('degraded')
  })

  it('is degraded, not hung, when Redis does not answer in time', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { pingRedis } = await importCache(() => new Promise<Response>(() => {}))
    expect(await pingRedis(20)).toBe('degraded')
  })

  it('is missing when Upstash is not configured', async () => {
    vi.resetModules()
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '')
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '')
    const { pingRedis } = await import('@/lib/cache')
    expect(await pingRedis()).toBe('missing')
  })
})
