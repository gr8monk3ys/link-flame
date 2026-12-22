"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { AuthPage } from "@/components/account/AuthPage";
import { Button } from "@/components/ui/button";

function ErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  const errorMessages: Record<string, string> = {
    Configuration: "Our sign-in is set up wrong. That is our mistake, not yours.",
    AccessDenied: "You do not have permission to sign in.",
    Verification: "This link has expired or has already been used.",
    Default: "Something went wrong while signing you in.",
  };

  const errorMessage = error ? errorMessages[error] || errorMessages.Default : errorMessages.Default;

  return (
    <AuthPage art="burnt" title="Sign-in didn&rsquo;t work" intro={errorMessage}>
      <div className="flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/auth/signin">Try again</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/contact">Contact us</Link>
        </Button>
      </div>
      <p>If it keeps happening, contact us and say what you saw here.</p>
    </AuthPage>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center" role="status">Loading…</div>}>
      <ErrorContent />
    </Suspense>
  );
}
