import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';

import { Analytics } from '@/components/layout/analytics';

// Google Analytics and Vercel Web Analytics are both injected as <script src>
// elements after mount; their URLs are the observable "analytics loaded" signal.
function analyticsScripts() {
  return Array.from(document.querySelectorAll<HTMLScriptElement>('script[src]'))
    .map((s) => s.src)
    .filter((src) => /googletagmanager|_vercel\/insights|vercel-scripts/.test(src));
}

// next/script skips any src it has already loaded in this process, so each
// test uses its own measurement ID; a shared one would let "nothing loaded"
// pass only because an earlier test loaded it.
let testId = 0;

describe('Analytics consent gate', () => {
  let gaId: string;

  beforeEach(() => {
    gaId = `G-TEST${++testId}`;
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', gaId);
    // In-memory Storage: Node 25+ ships a global localStorage that shadows
    // happy-dom's and is undefined without --localstorage-file.
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, String(value)),
      removeItem: (key: string) => void store.delete(key),
      clear: () => store.clear(),
    });
    document.querySelectorAll('script').forEach((s) => s.remove());
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('loads neither Google Analytics nor Vercel Analytics before the visitor chooses', async () => {
    render(<Analytics />);
    // Give the afterInteractive scripts every chance to inject.
    await new Promise((r) => setTimeout(r, 50));
    expect(analyticsScripts()).toEqual([]);
  });

  it('loads nothing after the visitor declined', async () => {
    localStorage.setItem('cookie-consent', 'declined');
    render(<Analytics />);
    await new Promise((r) => setTimeout(r, 50));
    expect(analyticsScripts()).toEqual([]);
  });

  it('loads both once the visitor has accepted', async () => {
    localStorage.setItem('cookie-consent', 'accepted');
    render(<Analytics />);
    await waitFor(() => {
      const scripts = analyticsScripts();
      expect(scripts.some((s) => s.includes(`googletagmanager.com/gtag/js?id=${gaId}`))).toBe(true);
      expect(scripts.some((s) => /_vercel\/insights|vercel-scripts/.test(s))).toBe(true);
    });
  });
});
