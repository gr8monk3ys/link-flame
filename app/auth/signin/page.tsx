"use client";

import { signIn } from "next-auth/react";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getSafeCallbackUrl } from "@/lib/safe-redirect";
import { AuthPage, Field, FormError } from "@/components/account/AuthPage";
import { Button } from "@/components/ui/button";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("That email and password don’t match an account. Check both and try again.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err) {
      setError("Sign-in didn’t go through. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage art="key" title="Sign in">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          id="email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
        <Field
          id="password"
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
        />
        <FormError>{error}</FormError>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <div className="mt-5 flex flex-wrap justify-between gap-x-6 gap-y-1">
        <Link href="/auth/signup" className="link tap font-semibold">
          Create an account
        </Link>
        <Link href="/auth/forgot-password" className="link tap font-semibold">
          Forgot password?
        </Link>
      </div>
    </AuthPage>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center" role="status">Loading…</div>}>
      <SignInForm />
    </Suspense>
  );
}
