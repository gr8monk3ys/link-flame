import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';

import { CookieConsent, CookieSettingsButton } from '@/components/layout/cookie-consent';
import { useCookieConsent } from '@/lib/cookie-consent';

function ConsentProbe() {
  return <output data-testid="consent">{String(useCookieConsent())}</output>;
}

function Page() {
  return (
    <>
      <CookieConsent />
      <CookieSettingsButton />
      <ConsentProbe />
    </>
  );
}

let store: Map<string, string>;

describe('CookieConsent banner', () => {
  beforeEach(() => {
    store = new Map();
    // In-memory Storage: Node 25+ ships a global localStorage that shadows
    // happy-dom's and is undefined without --localstorage-file.
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, String(value)),
      removeItem: (key: string) => void store.delete(key),
      clear: () => store.clear(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('asks a first-time visitor, with Accept and Decline styled alike', () => {
    render(<Page />);
    expect(screen.getByRole('region', { name: 'Cookies' })).toBeInTheDocument();
    const accept = screen.getByRole('button', { name: 'Accept' });
    const decline = screen.getByRole('button', { name: 'Decline' });
    expect(accept.className).toBe(decline.className);
  });

  it('Accept stores the choice, hides the banner and updates consent without a reload', () => {
    render(<Page />);
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(store.get('cookie-consent')).toBe('accepted');
    expect(screen.queryByRole('region', { name: 'Cookies' })).not.toBeInTheDocument();
    expect(screen.getByTestId('consent')).toHaveTextContent('accepted');
  });

  it('Decline stores the choice and keeps consent off', () => {
    render(<Page />);
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    expect(store.get('cookie-consent')).toBe('declined');
    expect(screen.queryByRole('region', { name: 'Cookies' })).not.toBeInTheDocument();
    expect(screen.getByTestId('consent')).toHaveTextContent('declined');
  });

  it('stays hidden for a returning visitor', () => {
    store.set('cookie-consent', 'declined');
    render(<Page />);
    expect(screen.queryByRole('region', { name: 'Cookies' })).not.toBeInTheDocument();
  });

  it('Cookie settings reopens it with focus inside, and returns focus after the choice', () => {
    store.set('cookie-consent', 'declined');
    render(<Page />);
    const settings = screen.getByRole('button', { name: 'Cookie settings' });
    settings.focus();
    act(() => fireEvent.click(settings));

    const region = screen.getByRole('region', { name: 'Cookies' });
    expect(region).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
    expect(store.get('cookie-consent')).toBe('accepted');
    expect(screen.queryByRole('region', { name: 'Cookies' })).not.toBeInTheDocument();
    expect(settings).toHaveFocus();
  });
});
