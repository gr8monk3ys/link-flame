"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthPage, Field, FormError } from "@/components/account/AuthPage";
import { Button } from "@/components/ui/button";

export default function SignUpPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [bonusAwarded, setBonusAwarded] = useState<{ points: number; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("The two passwords don’t match. Type them again.");
      return;
    }

    if (password.length < 8) {
      setError("Use at least 8 characters for the password.");
      return;
    }

    setLoading(true);

    try {
      const csrfResponse = await fetch("/api/csrf")
      const csrfData = await csrfResponse.json().catch(() => ({}))
      const csrfToken = typeof csrfData?.token === "string" ? csrfData.token : undefined

      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const details: { message?: string }[] | undefined = data?.error?.details;
        const detailMessage =
          Array.isArray(details) && details.length > 0 ? details[0]?.message : undefined;
        const errorMessage =
          (typeof data?.error === "string" ? data.error : data?.error?.message) ||
          detailMessage ||
          "Failed to create account";
        setError(errorMessage);
        setLoading(false);
        return;
      }

      // Check if bonus points were awarded
      const bonusWasAwarded = data.loyaltyBonus?.awarded;
      if (bonusWasAwarded) {
        setBonusAwarded({
          points: data.loyaltyBonus.points,
          message: data.loyaltyBonus.message,
        });
      }

      // Auto sign in after successful registration
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Account created but sign in failed. Please try signing in.");
        setLoading(false);
      } else {
        // Redirect with welcome bonus parameter if points were awarded
        const redirectUrl = bonusWasAwarded ? `/?welcome=true&bonus=${data.loyaltyBonus.points}` : "/";
        router.push(redirectUrl);
        router.refresh();
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <AuthPage art="match" tone="red" title="Create an account" intro="It keeps your orders and downloads in one place.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          id="name"
          name="name"
          label="Name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={loading}
        />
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
          autoComplete="new-password"
          minLength={8}
          hint="At least 8 characters."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
        />
        <Field
          id="confirmPassword"
          name="confirmPassword"
          label="Password again"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          disabled={loading}
        />
        <FormError>{error}</FormError>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </Button>
        <p className="text-muted-foreground">An account keeps your saved items in one place. The guides are free without one.</p>
      </form>
      <p className="mt-5!">
        Already have an account?{" "}
        <Link href="/auth/signin" className="link font-semibold">
          Sign in
        </Link>
      </p>
    </AuthPage>
  );
}
