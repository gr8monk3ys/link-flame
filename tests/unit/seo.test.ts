import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it, vi } from 'vitest'

// The root layout loads self-hosted fonts through next/font, which only runs in Next.
vi.mock('next/font/local', () => ({ default: () => ({ variable: 'font', className: 'font' }) }))

import robots, { AI_AND_SEARCH_BOTS } from '@/app/robots'
import { metadata as homeMetadata } from '@/app/page'
import { metadata as layoutMetadata } from '@/app/layout'
import { PERSON_ID, homeJsonLd } from '@/lib/structured-data'
import { getBaseUrl } from '@/lib/url'

/**
 * Search engines and AI answer engines (ChatGPT search, Claude, Perplexity,
 * Gemini) can only cite pages they may crawl and understand. These tests pin
 * what crawlers are told.
 */

type Rule = { userAgent?: string | string[]; allow?: string | string[]; disallow?: string | string[] }
const asList = (value: string | string[] | undefined): string[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value]

describe('robots.txt', () => {
  const result = robots()
  const rules = asList(result.rules as never) as unknown as Rule[]

  it('lets every search and AI answer bot read the public site', () => {
    const named = rules.flatMap((rule) => asList(rule.userAgent))
    for (const bot of [
      'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot',
      'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot',
      'DuckAssistBot', 'Amzn-SearchBot', 'MistralAI-User',
    ]) {
      expect(AI_AND_SEARCH_BOTS).toContain(bot)
      expect(named).toContain(bot)
    }
    expect(named).toContain('*')
  })

  it('gives every group the same private paths, since a named group replaces *', () => {
    const first = asList(rules[0]?.disallow)
    expect(first).toEqual(expect.arrayContaining(['/api/', '/account/', '/checkout/', '/auth/']))
    for (const rule of rules) expect(asList(rule.disallow)).toEqual(first)
  })

  it('does not hide the CSS and JS crawlers need to render pages', () => {
    for (const rule of rules) expect(asList(rule.disallow)).not.toContain('/_next/')
  })
})

describe('metadata', () => {
  it('gives the home page a canonical URL and a full-length title and description', () => {
    expect(homeMetadata.alternates?.canonical).toBe('/')
    const title = (homeMetadata.title as { absolute: string }).absolute
    expect(title.length).toBeGreaterThanOrEqual(50)
    expect(title.length).toBeLessThanOrEqual(60)
    const description = homeMetadata.description ?? ''
    expect(description.length).toBeGreaterThanOrEqual(120)
    expect(description.length).toBeLessThanOrEqual(160)
  })

  it('shares the 1200x630 card, without pointing every page at the home URL', () => {
    expect(layoutMetadata.openGraph).toMatchObject({ images: [{ url: '/og.png', width: 1200, height: 630 }] })
    expect(layoutMetadata.openGraph).not.toHaveProperty('url')
    expect(layoutMetadata.alternates).toBeUndefined()
  })

  // A page without a canonical can be indexed under link-flame-rouge.vercel.app
  // or link-flame.vivancedata.com as well as the real host.
  it('sets a canonical on every indexable page with static metadata', () => {
    const appDir = join(__dirname, '../../app')
    const pages: string[] = []
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) walk(path)
        else if (name === 'page.tsx') pages.push(path)
      }
    }
    walk(appDir)
    const missing = pages.filter((path) => {
      const source = readFileSync(path, 'utf8')
      return (
        source.includes('export const metadata') &&
        !source.includes('index: false') &&
        !source.includes('canonical')
      )
    })
    expect(missing.map((path) => relative(appDir, path))).toEqual([])
  })
})

describe('structured data', () => {
  it('describes the publisher and credits its maker by the shared @id', () => {
    const graph = homeJsonLd()['@graph'] as Array<Record<string, unknown>>
    const byType = (type: string) => graph.find((node) => node['@type'] === type)
    expect(byType('Organization')).toMatchObject({
      name: 'Link Flame',
      url: `${getBaseUrl()}/`,
      founder: { '@id': PERSON_ID },
    })
    expect(byType('WebSite')).toMatchObject({ url: `${getBaseUrl()}/` })
    expect(byType('Person')).toMatchObject({
      '@id': 'https://lscaturchio.xyz/#person',
      name: 'Lorenzo Scaturchio',
      url: 'https://lscaturchio.xyz',
    })
    expect(JSON.stringify(graph)).not.toMatch(/aggregateRating|review/i)
  })
})

describe('llms.txt', () => {
  const text = readFileSync(join(__dirname, '../../public/llms.txt'), 'utf8')

  it('opens with the name and a one-line summary and credits the maker', () => {
    expect(text.startsWith('# Link Flame\n\n> ')).toBe(true)
    expect(text).toContain('https://link-flame.lscaturchio.xyz')
    expect(text).toContain('https://lscaturchio.xyz')
  })
})
