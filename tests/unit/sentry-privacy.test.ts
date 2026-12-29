// @vitest-environment node
import { createServer, request, type Server } from 'http'
import type { AddressInfo } from 'net'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import * as Sentry from '@sentry/nextjs'

// Built here because Sentry also sends the source lines around an error.
const secret = (name: string) => ['private', name].join('-')
const ip = Array(4).fill(9).join('.')

/** Starts Sentry the way the server does, against a local stand-in for Sentry. */
describe('Sentry leaves private request data out', () => {
  const sent: string[] = []
  let server: Server
  let port: number

  beforeAll(async () => {
    server = createServer((req, res) => {
      const chunks: Buffer[] = []
      req.on('data', (chunk) => chunks.push(chunk))
      req.on('end', () => {
        sent.push(Buffer.concat(chunks).toString())
        res.end('{}')
      })
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    port = (server.address() as AddressInfo).port
    vi.stubEnv('SENTRY_DSN', `http://public@127.0.0.1:${port}/1`)
    vi.stubEnv('NEXT_PUBLIC_SENTRY_FORCE_ENABLE', '1')
    vi.spyOn(Math, 'random').mockReturnValue(0) // keep every trace, not 1 in 10
    await import('../../sentry.server.config')
  })

  afterAll(async () => {
    await Sentry.close()
    vi.unstubAllEnvs()
    server.close()
  })

  it('in error reports, traces and the steps before an error', async () => {
    // A real request: Sentry reads the body off it, whatever `httpBodies` says.
    const site = createServer((req, res) => {
      req.on('data', () => {})
      req.on('end', async () => {
        const target = req.url ?? ''
        await Sentry.startSpan(
          // Next.js puts the full address on its own trace.
          {
            name: 'POST /api/checkout',
            forceTransaction: true,
            attributes: { 'http.target': target },
          },
          async () => {
            Sentry.addBreadcrumb({ category: 'navigation', data: { from: target, to: target } })
            await fetch(`http://127.0.0.1:${port}/lookup?key=${secret('outgoing')}`)
            Sentry.startSpan({ name: `GET ${target}` }, () => {})
            Sentry.captureException(new Error('checkout failed'))
          }
        )
        res.end()
      })
    })
    await new Promise<void>((resolve) => site.listen(0, '127.0.0.1', resolve))
    await new Promise<void>((resolve, reject) => {
      const req = request(
        {
          host: '127.0.0.1',
          port: (site.address() as AddressInfo).port,
          path: `/api/checkout?ticket=${secret('query')}`,
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${secret('bearer')}`,
            'x-api-key': secret('key'),
            cookie: `__session=${secret('session')}`,
            'x-forwarded-for': ip,
          },
        },
        (res) => res.resume().on('end', resolve)
      )
      req.on('error', reject)
      req.end(JSON.stringify({ email: secret('body') }))
    })
    site.close()
    await Sentry.flush(5000)

    const all = sent.join('\n')
    expect(all).toContain('checkout failed')
    expect(all).toContain('"type":"transaction"')
    expect(all).toContain('"http.target":"/api/checkout"')
    expect(all).toContain('"to":"/api/checkout"')
    expect(all).toContain('"description":"GET /api/checkout"')
    expect(all.match(/private-\w+/g)).toBeNull()
    expect(all).not.toContain(ip)
  })
})
