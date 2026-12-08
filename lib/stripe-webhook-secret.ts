import { logger } from '@/lib/logger'

/**
 * Reads a webhook signing secret from the environment, trimmed. Stripe secrets
 * never contain whitespace, but a pasted value often carries a trailing
 * newline, and then every signature check fails.
 */
export function readWebhookSecret(name: string): string | undefined {
  return process.env[name]?.trim() || undefined
}

/**
 * Resolves the signing secret for one Stripe webhook route.
 *
 * Two routes verify Stripe signatures - /api/webhook and
 * /api/subscriptions/webhook - and the latter used to fall back to the
 * shared STRIPE_WEBHOOK_SECRET whenever its dedicated secret was unset. That
 * fallback makes one leaked secret enough to forge events against both,
 * and the subscription route mutates subscription state, so a forged event
 * there can grant paid access.
 *
 * Stripe signs each endpoint's events with *that endpoint's* signing secret, so
 * in a correctly configured production account every route that actually
 * receives traffic already has its own secret. The fallback's only real use is
 * local development, where `stripe listen` forwards to several paths under a
 * single secret. So it is kept there and refused in production.
 */
export function resolveWebhookSecret(dedicatedName: string): string {
  const dedicated = readWebhookSecret(dedicatedName)
  if (dedicated) {
    return dedicated
  }

  const shared = readWebhookSecret('STRIPE_WEBHOOK_SECRET')

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      `Missing ${dedicatedName}. Register this route as its own webhook ` +
        `endpoint in the Stripe dashboard and set ${dedicatedName} to its ` +
        `signing secret. Falling back to the shared STRIPE_WEBHOOK_SECRET is ` +
        `refused in production: one leaked secret would forge events for every ` +
        `webhook route.`
    )
  }

  if (!shared) {
    throw new Error(`Missing ${dedicatedName} or STRIPE_WEBHOOK_SECRET`)
  }

  logger.warn(
    `${dedicatedName} not set; using the shared STRIPE_WEBHOOK_SECRET. ` +
      `This is allowed in development only - production requires a dedicated secret.`
  )
  return shared
}
