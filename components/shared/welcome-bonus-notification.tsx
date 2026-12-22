"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { X, Gift, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

/**
 * WelcomeBonusNotification
 *
 * Displays a notification when a new user signs up and receives their welcome bonus.
 * Automatically appears when the URL contains ?welcome=true&bonus=200 query params.
 *
 * The notification can be dismissed and won't reappear for that session.
 */
export function WelcomeBonusNotification() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const isWelcome = searchParams.get("welcome") === "true";
  const bonusPoints = searchParams.get("bonus");

  useEffect(() => {
    if (isWelcome && bonusPoints) {
      // Small delay for better UX
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isWelcome, bonusPoints]);

  const handleDismiss = () => {
    setIsClosing(true);
    // Wait for animation to complete
    setTimeout(() => {
      setIsVisible(false);
      // Clean up URL params
      const url = new URL(window.location.href);
      url.searchParams.delete("welcome");
      url.searchParams.delete("bonus");
      router.replace(url.pathname, { scroll: false });
    }, 300);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div
      role="status"
      className={`fixed bottom-4 right-4 z-50 max-w-md transition-[transform,opacity] duration-300 ${
        isClosing ? "translate-y-full opacity-0" : "translate-y-0 opacity-100"
      }`}
    >
      <div className="relative overflow-hidden rounded-lg border border-success/40 bg-card p-4">
        {/* Confetti-like decoration */}
        <div className="absolute -right-2 -top-2 size-20 rotate-12 rounded-full bg-muted opacity-50" />
        <div className="absolute -bottom-4 -left-4 size-16 -rotate-12 rounded-full bg-muted opacity-50" />

        <button
          onClick={handleDismiss}
          className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Dismiss notification"
        >
          <X className="size-4" />
        </button>

        <div className="relative flex gap-4">

          <div className="flex-1 pr-6">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground">Welcome to Link Flame!</h3>
              <Sparkles className="size-4 text-warning" />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              You have earned <span className="font-bold text-success">{bonusPoints} bonus points</span> for joining our community!
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              They take money off an order once the shop has products to sell.
            </p>

            <div className="mt-3 flex gap-2">
              <Button size="sm" className="bg-success hover:bg-success/85" asChild>
                <Link href="/account/loyalty">
                  View My Points
                </Link>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleDismiss}
              >
                Dismiss
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
