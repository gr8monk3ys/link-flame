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

// 200 whenever the database answers: uptime monitors and Vercel treat non-200 as
// "down", and a store in Stripe test mode is up, just not launched. What is left
// before launch goes in `warnings`. Only a dead database returns 503.
export async function GET() {
  try {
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
