import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import DemoVideoSection from '@/components/home/DemoVideoSection'

describe('DemoVideoSection', () => {
  it('shows the narrated demo with native controls', () => {
    render(<DemoVideoSection />)

    expect(screen.getByRole('heading', { level: 2, name: 'See it in 36 seconds' })).toBeInTheDocument()
    const video = screen.getByLabelText('Link Flame demo video')
    expect(video.tagName).toBe('VIDEO')
    expect(video).toHaveAttribute('src', '/videos/link-flame-demo.mp4')
    expect(video).toHaveAttribute('controls')
    expect(video).toHaveAttribute('preload', 'metadata')
  })
})
