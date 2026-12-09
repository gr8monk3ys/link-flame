import { createHmac } from 'node:crypto'
import { describe, it, expect } from 'vitest'
import { describeSignatureFailure } from '@/lib/stripe-webhook-diagnostics'

const NOW = 1_796_765_045
const SECRET = 'whsec_abcDEF0123456789abcDEF0123456789'

function signedHeader(body: string, secret: string, timestamp = NOW): string {
  const v1 = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex')
  return `t=${timestamp},v1=${v1}`
}

const body = JSON.stringify({
  id: 'evt_123',
  object: 'event',
  type: 'invoice.paid',
  livemode: true,
  api_version: '2025-01-27.acacia',
  account: 'acct_456',
  created: NOW - 30,
})

describe('describeSignatureFailure', () => {
  it('says the secret matches when the header was signed with it', () => {
    // A failure with signedWithConfiguredSecret: true means the body was
    // changed on the way in, not that the secret is wrong.
    const facts = describeSignatureFailure(body, signedHeader(body, SECRET), SECRET, NOW)
    expect(facts.signedWithConfiguredSecret).toBe(true)
  })

  it('says the secret does not match when another endpoint signed the event', () => {
    const facts = describeSignatureFailure(
      body,
      signedHeader(body, 'whsec_someOtherEndpointSecret000000000'),
      SECRET,
      NOW
    )
    expect(facts.signedWithConfiguredSecret).toBe(false)
    expect(facts.secretShape).toBe('ok')
  })

  it('reports what the unverified body claims to be, to show which account and mode sent it', () => {
    const facts = describeSignatureFailure(body, signedHeader(body, 'whsec_other'), SECRET, NOW)
    expect(facts.unverifiedEvent).toEqual({
      id: 'evt_123',
      type: 'invoice.paid',
      livemode: true,
      account: 'acct_456',
      apiVersion: '2025-01-27.acacia',
      ageSeconds: 30,
    })
  })

  it('reports the signature timestamp age and how many v1 signatures came', () => {
    const header = `t=${NOW - 900},v1=aaa,v1=bbb,v0=ccc`
    const facts = describeSignatureFailure(body, header, SECRET, NOW)
    expect(facts.signatureAgeSeconds).toBe(900)
    expect(facts.v1SignatureCount).toBe(2)
  })

  it('handles a missing or malformed header', () => {
    expect(describeSignatureFailure(body, null, SECRET, NOW)).toMatchObject({
      signatureAgeSeconds: null,
      v1SignatureCount: 0,
      signedWithConfiguredSecret: false,
    })
    expect(describeSignatureFailure(body, 'garbage', SECRET, NOW).v1SignatureCount).toBe(0)
  })

  it('handles a body that is not JSON', () => {
    const facts = describeSignatureFailure('not json', signedHeader('not json', 'x'), SECRET, NOW)
    expect(facts.unverifiedEvent).toBeNull()
  })

  it.each([
    [undefined, 'missing'],
    ['sk_live_wrongKindOfKey', 'no_whsec_prefix'],
    ['"whsec_abc123"', 'quoted'],
    ['whsec_abc 123', 'contains_whitespace'],
    ['whsec_abc123\nwhsec_def456', 'contains_whitespace'],
    ['whsec_abc$123', 'unexpected_characters'],
    [SECRET, 'ok'],
  ])('classifies the configured secret %j as %s', (secret, shape) => {
    expect(describeSignatureFailure(body, null, secret, NOW).secretShape).toBe(shape)
  })

  it('never includes the secret or the signature in its output', () => {
    const header = signedHeader(body, SECRET)
    const output = JSON.stringify(describeSignatureFailure(body, header, SECRET, NOW))
    expect(output).not.toContain(SECRET)
    expect(output).not.toContain(SECRET.slice('whsec_'.length, 'whsec_'.length + 8))
    expect(output).not.toContain(header.split('v1=')[1])
  })
})
