import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import DemoVideoSection from '@/components/home/DemoVideoSection'

describe('DemoVideoSection', () => {
  it('shows the narrated free-guides demo with captions and a poster', () => {
    const { container } = render(<DemoVideoSection />)

    expect(screen.getByRole('heading', { level: 2, name: 'See it in 68 seconds' })).toBeInTheDocument()
    const video = screen.getByLabelText('Link Flame demo video')
    expect(video.tagName).toBe('VIDEO')
    expect(video).toHaveAttribute('src', '/videos/link-flame-demo.mp4')
    expect(video).toHaveAttribute('poster', '/videos/link-flame-demo-poster.jpg')
    expect(video).toHaveAttribute('controls')
    expect(video).toHaveAttribute('preload', 'metadata')
    const track = container.querySelector('track')
    expect(track).toHaveAttribute('kind', 'captions')
    expect(track).toHaveAttribute('src', '/videos/link-flame-demo.vtt')
  })

  it('is back on the homepage', () => {
    const page = readFileSync(join(process.cwd(), 'app/page.tsx'), 'utf8')
    expect(page).toMatch(/<DemoVideoSection \/>/)
  })

  it('narrates no prices, since the guides are free', () => {
    const captions = readFileSync(join(process.cwd(), 'public/videos/link-flame-demo.vtt'), 'utf8')
    expect(captions).not.toMatch(/\$\d/)
    expect(captions).toMatch(/free guides/)
  })
})
