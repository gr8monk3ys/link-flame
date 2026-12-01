import { timingSafeEqual } from 'node:crypto'
import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'
import { errorResponse, successResponse } from '@/lib/api-response'
import { pingRedis } from '@/lib/cache'
import {
  getMissingEmailVars,
  getProductionReadinessIssues,
  getStripeMode,
} from '@/lib/production-readiness'

export const dynamic = 'force-dynamic'

// Fails closed: with HEALTH_CHECK_TOKEN unset, nobody gets the details.
function hasHealthToken(request: Request): boolean {
  const expected = process.env.HEALTH_CHECK_TOKEN
  const header = request.headers.get('authorization')
  if (!expected || !header?.startsWith('Bearer ')) return false
  const a = Buffer.from(header.slice('Bearer '.length))
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

// 200 whenever the database answers: uptime monitors treat non-200 as "down",
// and a store in Stripe test mode is up, just not launched. Only a dead
// database returns 503. Anonymous callers get liveness only, with no timing and
// no Redis ping, because "rate limiting is degraded" tells an attacker when to push.
export async function GET(request: Request) {
  const detailed = hasHealthToken(request)
  try {
    if (!detailed) {
      await prisma.$queryRaw`SELECT 1`
      return successResponse({ ok: true, checks: { db: 'up' } })
    }

    const startMs = Date.now()
    const [, redis] = await Promise.all([prisma.$queryRaw`SELECT 1`, pingRedis()])
    const durationMs = Date.now() - startMs

    const warnings = getProductionReadinessIssues()
    if (redis === 'degraded') {
      warnings.push('Redis is not answering PING: rate limiting has fallen back to per-instance memory')
    }
    if (warnings.length > 0) logger.warn('Health check has warnings', { warnings })

    return successResponse(
      {
        ok: true,
        ready: warnings.length === 0,
        checks: {
          db: 'up',
          redis,
          stripe: getStripeMode(),
          email: getMissingEmailVars().length === 0 ? 'configured' : 'missing',
        },
        warnings,
      },
      { durationMs }
    )
  } catch (error) {
    logger.error('Health check failed', error)
    return errorResponse('Service unhealthy', 'UNHEALTHY', undefined, 503)
  }
}
