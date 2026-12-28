import { describe, expect, it, vi } from 'vitest'

// Only the exported matcher is under test; Auth.js itself is not loaded here.
vi.mock('next-auth', () => ({ default: () => ({ auth: (handler: unknown) => handler }) }))

const { config } = await import('@/proxy')

// The proxy wraps Auth.js, which re-sends a refreshed session cookie on every
// response it handles. A long media download that started before sign-out and
// finished after it used to put that cookie back, so the user stayed signed in.
// Static files therefore must not go through the proxy at all.
const [pagesMatcher] = config.matcher
const matches = (path: string) => new RegExp(`^${pagesMatcher}$`).test(path)

describe('proxy matcher', () => {
  it.each([
    '/videos/link-flame-demo.mp4',
    '/videos/link-flame-demo.vtt',
    '/videos/link-flame-demo-poster.jpg',
    '/llms.txt',
    '/downloads/guide.pdf',
    '/favicon.ico',
  ])('skips the static file %s', (path) => {
    expect(matches(path)).toBe(false)
  })

  it.each(['/', '/account', '/auth/signout', '/guides-and-tips/green-home'])(
    'still runs for the page %s',
    (path) => {
      expect(matches(path)).toBe(true)
    }
  )
})
