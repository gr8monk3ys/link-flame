import { describe, it, expect, vi } from 'vitest'
import { Prisma } from '@prisma/client'

const findMany = vi.hoisted(() => vi.fn(async () => []))

vi.mock('@/lib/auth', () => ({
  getServerAuth: vi.fn(async () => ({ userId: 'admin-1' })),
  requireRole: vi.fn(async () => true),
}))
vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: vi.fn(async () => ({ success: true, reset: 0 })),
  getIdentifier: vi.fn(() => 'user:admin-1'),
}))
vi.mock('@/lib/prisma', () => ({
  prisma: { order: { findMany, count: vi.fn(async () => 0) } },
}))
vi.mock('@/lib/logger', () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }))

import { GET } from '@/app/api/orders/route'

describe('GET /api/orders?admin=true', () => {
  it('only includes relations the Order model has', async () => {
    const res = await GET(new Request('http://localhost/api/orders?admin=true&limit=50') as never)
    expect(res.status).toBe(200)

    const relations = Prisma.dmmf.datamodel.models
      .find((m) => m.name === 'Order')!
      .fields.filter((f) => f.kind === 'object')
      .map((f) => f.name)
    const calls = findMany.mock.calls as unknown as [{ include: Record<string, unknown> }][]
    const include = calls[0]![0].include
    for (const key of Object.keys(include)) expect(relations).toContain(key)
  })
})
