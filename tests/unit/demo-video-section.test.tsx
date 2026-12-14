import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { render, screen } from '@testing-library/react'
import DemoVideoSection from '@/components/home/DemoVideoSection'

describe('DemoVideoSection', () => {
  it('shows the narrated demo with captions, a poster, and nothing loaded until play', () => {
    render(<DemoVideoSection />)

    expect(screen.getByRole('heading', { level: 2, name: 'See the whole store in 76 seconds' })).toBeInTheDocument()
    const video = screen.getByLabelText('Link Flame demo video')
    expect(video.tagName).toBe('VIDEO')
    expect(video).toHaveAttribute('controls')
    expect(video).toHaveAttribute('preload', 'none')
    expect(video).toHaveAttribute('poster', '/videos/link-flame-demo-poster.jpg')
    expect(video.querySelector('source')).toHaveAttribute('src', '/videos/link-flame-demo.mp4')
    const captions = video.querySelector('track')
    expect(captions).toHaveAttribute('kind', 'captions')
    expect(captions).toHaveAttribute('src', '/videos/link-flame-demo.vtt')
    for (const file of ['link-flame-demo.mp4', 'link-flame-demo.vtt', 'link-flame-demo-poster.jpg']) {
      expect(existsSync(join(process.cwd(), 'public', 'videos', file)), file).toBe(true)
    }
  })
})
