import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Facts about a Stripe webhook request that failed its signature check, safe
 * to log: nothing here reveals the signing secret or a usable signature.
 *
 * Stripe's own error ("No signatures found matching the expected signature")
 * reads the same whether the configured secret belongs to another endpoint,
 * another Stripe account, test mode instead of live, or the body was changed
 * on the way in. These facts tell those apart:
 *
 * - signedWithConfiguredSecret: false with secretShape 'ok' means the request
 *   was signed by an endpoint whose secret is not the one configured. The
 *   unverified event's livemode and account say which mode and account sent it.
 * - signedWithConfiguredSecret: true means the secret is right and something
 *   altered the body or the timestamp is too old.
 * - any other secretShape means the stored value was pasted wrongly.
 *
 * unverifiedEvent is read from a body that failed verification, so it is a
 * claim by whoever sent the request: use it to find the sender, never to act.
 */
export type SecretShape =
  | 'ok'
  | 'missing'
  | 'quoted'
  | 'contains_whitespace'
  | 'no_whsec_prefix'
  | 'unexpected_characters'

export interface SignatureFailureFacts {
  secretShape: SecretShape
  secretLength: number
  signedWithConfiguredSecret: boolean
  signatureAgeSeconds: number | null
  v1SignatureCount: number
  bodyLength: number
  unverifiedEvent: {
    id: unknown
    type: unknown
    livemode: unknown
    account: unknown
    apiVersion: unknown
    ageSeconds: number | null
  } | null
}

function secretShape(secret: string | undefined): SecretShape {
  if (!secret) return 'missing'
  if (/^["'`]|["'`]$/.test(secret)) return 'quoted'
  if (/\s/.test(secret)) return 'contains_whitespace'
  if (!secret.startsWith('whsec_')) return 'no_whsec_prefix'
  if (!/^whsec_[A-Za-z0-9+/=]+$/.test(secret)) return 'unexpected_characters'
  return 'ok'
}

function parseHeader(header: string | null) {
  let timestamp: number | null = null
  const v1: string[] = []
  for (const part of (header ?? '').split(',')) {
    const [key, value] = part.split('=', 2)
    if (key === 't' && value && /^\d+$/.test(value)) timestamp = Number(value)
    if (key === 'v1' && value) v1.push(value)
  }
  return { timestamp, v1 }
}

function matchesAny(expectedHex: string, candidates: string[]): boolean {
  const expected = Buffer.from(expectedHex, 'hex')
  return candidates.some((candidate) => {
    const actual = Buffer.from(candidate, 'hex')
    return actual.length === expected.length && timingSafeEqual(actual, expected)
  })
}

function readUnverifiedEvent(body: string, now: number): SignatureFailureFacts['unverifiedEvent'] {
  let parsed: unknown
  try {
    parsed = JSON.parse(body)
  } catch {
    return null
  }
  if (!parsed || typeof parsed !== 'object') return null
  const event = parsed as Record<string, unknown>
  return {
    id: event.id,
    type: event.type,
    livemode: event.livemode,
    account: event.account,
    apiVersion: event.api_version,
    ageSeconds: typeof event.created === 'number' ? now - event.created : null,
  }
}

export function describeSignatureFailure(
  body: string,
  signatureHeader: string | null,
  secret: string | undefined,
  now: number = Math.floor(Date.now() / 1000)
): SignatureFailureFacts {
  const { timestamp, v1 } = parseHeader(signatureHeader)

  let signedWithConfiguredSecret = false
  if (secret && timestamp !== null && v1.length > 0) {
    const expected = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex')
    signedWithConfiguredSecret = matchesAny(expected, v1)
  }

  return {
    secretShape: secretShape(secret),
    secretLength: secret?.length ?? 0,
    signedWithConfiguredSecret,
    signatureAgeSeconds: timestamp === null ? null : now - timestamp,
    v1SignatureCount: v1.length,
    bodyLength: body.length,
    unverifiedEvent: readUnverifiedEvent(body, now),
  }
}
