"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "linkflame_announcement_dismissed_v1";
const DISMISSED_CLASS = "announcement-dismissed";

/**
 * Runs inline, before the bar is parsed, so a visitor who dismissed the bar
 * never sees it flash. Pairs with the `.announcement-dismissed` rule in
 * globals.css. It is the same pre-hydration trick next-themes uses for the
 * colour scheme. The strict CSP allows it by SHA-256 hash (lib/csp.ts), so
 * change `INLINE_SCRIPT_HASHES.announcement` whenever this string changes.
 */
export const PRE_PAINT_SCRIPT = `try{if(localStorage.getItem(${JSON.stringify(
  STORAGE_KEY
)})==="1")document.documentElement.classList.add(${JSON.stringify(
  DISMISSED_CLASS
)})}catch(e){}`;

/**
 * Two store facts on a teal strip. A phone has room for one line, so it gets
 * the first and the other waits for a wider screen.
 */
export function AnnouncementBar({ className }: { className?: string }) {
  // The bar is in the server HTML. It used to start `dismissed` and appear
  // after hydration, which pushed the whole page down by its height (a 0.10
  // layout shift on mobile) and repainted the hero on every visit.
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let isDismissed = false;
    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      isDismissed = value === "1";
    } catch {
      isDismissed = false;
    }
    if (isDismissed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDismissed(true);
    }
  }, []);

  const onDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  };

  if (dismissed) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />
      <div
        data-announcement-bar=""
        className={cn("tone-teal", className)}
        role="region"
        aria-label="Store announcement"
      >
        <div className="container flex items-center justify-between gap-3 px-4 py-1 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-8 text-sm font-semibold">
            <span>Guides download the moment you pay</span>
            <Link href="/account/loyalty" className="link tap hidden md:inline-flex">
              Members earn points on every order
            </Link>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-xl font-bold hover:bg-accent"
            aria-label="Dismiss announcement"
          >
            <span aria-hidden>×</span>
          </button>
        </div>
      </div>
    </>
  );
}
