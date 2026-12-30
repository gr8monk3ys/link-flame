// @vitest-environment node
import { createServer, request, type Server } from 'http'
import type { AddressInfo } from 'net'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import * as Sentry from '@sentry/nextjs'

import { sentryPrivacy } from '@/lib/sentry-privacy'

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
            Sentry.captureRequestError(
              new Error('page failed'),
              { path: target, method: 'POST', headers: {} },
              { routerKind: 'App Router', routePath: '/api/checkout', routeType: 'route' }
            )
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
          path: `/api/gift-cards/${secret('path')}?ticket=${secret('query')}`,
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
    expect(all).toContain('page failed')
    expect(all).toContain('"type":"transaction"')
    expect(all).toContain('"http.target":"/api/gift-cards/[hidden]"')
    expect(all).toContain('"to":"/api/gift-cards/[hidden]"')
    expect(all).toContain('"description":"GET /api/gift-cards/[hidden]"')
    expect(all.match(/private-\w+/g)).toBeNull()
    expect(all).not.toContain(ip)
  })
  it('drops the page a visitor came from, which older browser versions of Sentry add', () => {
    const event = {
      request: {
        url: 'https://example.com/',
        headers: { Referer: `https://example.com/?t=${secret('referer')}`, 'User-Agent': 'Firefox' },
      },
    }
    const clean = { url: 'https://example.com/', headers: { 'User-Agent': 'Firefox' } }
    expect(sentryPrivacy.beforeSend({ type: undefined, ...structuredClone(event) }).request).toEqual(clean)
    expect(
      sentryPrivacy.beforeSendTransaction({ type: 'transaction', ...structuredClone(event) }).request
    ).toEqual(clean)
  })

  it('hides the page address that an inline script error carries as a file name', () => {
    const files = ['app:///_next/static/chunks/main.js?v=1', 'node_modules/next/dist/shared/lib/router.js']
    const frames = (page: string) => [page, ...files].map((name) => ({ filename: name, abs_path: name }))
    const event = {
      type: undefined,
      exception: {
        values: [{ stacktrace: { frames: frames(`app:///wishlists/shared/${secret('path')}?token=${secret('query')}`) } }],
      },
    }
    sentryPrivacy.beforeSend(event)
    expect(event.exception.values[0].stacktrace.frames).toEqual(frames('app:///wishlists/shared/[hidden]'))
  })

  it('drops the values that Prisma prints in its errors and its log lines', () => {
    const text = (data: string) =>
      `Invalid \`prisma.user.create()\` invocation:${data}Argument \`name\` is missing.`
    const printed = text(`\n\n{\n  data: {\n    email: "${secret('email')}"\n  }\n}\n\n`)
    const error = { type: 'PrismaClientValidationError', value: `\n${printed}` }
    sentryPrivacy.beforeSend({ type: undefined, exception: { values: [error] } })
    expect(error.value).toBe(`\n${text(' ')}`)

    const line = { category: 'console', message: `prisma:error ${printed}`, data: { arguments: [printed] } }
    expect(sentryPrivacy.beforeBreadcrumb(line)).toEqual({
      category: 'console',
      message: `prisma:error ${text(' ')}`,
      data: {},
    })
  })
})
