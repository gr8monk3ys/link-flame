"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Icons } from "@/components/shared/icons";
import { cn } from "@/lib/utils";

export function AccountLink({ className }: { className?: string }) {
  const { status } = useSession();

  const href = status === "authenticated" ? "/account" : "/auth/signin";

  return (
    <Link href={href} className={cn("cta-secondary size-11 rounded-md", className)}>
      <Icons.user className="size-5" aria-hidden="true" />
      <span className="sr-only">Account</span>
    </Link>
  );
}
