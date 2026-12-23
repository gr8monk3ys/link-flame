"use client";

import Link from "next/link";

import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <StatusPage title="You are offline" tone="teal">
      <p className="mt-4 max-w-lg text-lg text-muted-foreground">
        This page needs a connection. Check yours, then try again. Guides you already
        downloaded still open without one.
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button size="lg" onClick={() => window.location.reload()}>
          Try again
        </Button>
        <Link href="/" className="link tap font-bold">
          Open the saved home page
        </Link>
      </div>
    </StatusPage>
  );
}
