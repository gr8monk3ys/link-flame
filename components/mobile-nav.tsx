"use client";

import * as React from "react";
import Link from "next/link";
import { X } from "lucide-react";

import { NavItem } from "@/types/nav";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  className?: string;
  items?: NavItem[];
  onClose: () => void;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The phone and tablet menu: the whole screen in safety teal, set large. */
export function MobileNav({ className, items, onClose }: MobileNavProps) {
  const panelRef = React.useRef<HTMLElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);
  // The parent passes a fresh inline callback each render; read it through a
  // ref so the keydown listener is attached once, not on every render.
  const onCloseRef = React.useRef(onClose);
  React.useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Lock body scroll while open, move focus into the dialog, and hand focus
  // back to whatever opened it (the menu button) when it closes.
  React.useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
      previouslyFocused?.focus?.();
    };
  }, []);

  // Escape closes; Tab and Shift+Tab stay inside the dialog (aria-modal).
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !panelRef.current.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panelRef.current.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      <div
        className="overlay-scrim fixed inset-0 z-40 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      <nav
        ref={panelRef}
        className={cn(
          "tone-teal fixed inset-y-0 left-0 z-50 flex w-full max-w-md flex-col lg:hidden",
          className
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div className="flex h-18 shrink-0 items-center gap-4 px-4 sm:px-6">
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="cta-secondary size-11 rounded-md"
            aria-label="Close menu"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <span className="text-lg font-bold">Menu</span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-10 sm:px-6">
          {items?.map((item) =>
            item.href ? (
              <Link
                key={item.title}
                href={item.href}
                onClick={onClose}
                data-voice="display"
                className="block py-2 font-display text-4xl leading-none hover:text-primary"
              >
                {item.title}
              </Link>
            ) : item.items ? (
              <div key={item.title} className="py-2">
                <h2 className="text-4xl leading-none">{item.title}</h2>
                <ul className="mt-2 border-l-4 border-primary pl-4">
                  {item.items.map((subitem) =>
                    subitem.href ? (
                      <li key={subitem.title}>
                        <Link
                          href={subitem.href}
                          onClick={onClose}
                          className="tap w-full text-lg font-medium hover:text-primary"
                        >
                          {subitem.title}
                        </Link>
                      </li>
                    ) : null
                  )}
                </ul>
              </div>
            ) : null
          )}
        </div>
      </nav>
    </>
  );
}
