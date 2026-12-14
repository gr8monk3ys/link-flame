import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

describe('admin sidebar', () => {
  it('links only to admin pages that exist', () => {
    const layout = readFileSync(join(process.cwd(), 'app/admin/layout.tsx'), 'utf8')
    const hrefs = [...layout.matchAll(/href: '(\/admin[^']*)'/g)].map((m) => m[1]!)
    expect(hrefs.length).toBeGreaterThan(0)
    for (const href of hrefs) {
      expect(existsSync(join(process.cwd(), 'app', href, 'page.tsx')), href).toBe(true)
    }
  })
})
