"use client"

import { useState, Suspense, useEffect, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { AuthPage, Field, FormError } from "@/components/account/AuthPage"
import { Button } from "@/components/ui/button"

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [csrfToken, setCsrfToken] = useState<string | null>(null)

  const fetchCsrfToken = useCallback(async () => {
    try {
      const response = await fetch("/api/csrf")
      const data = await response.json()
      if (data.token) {
        setCsrfToken(data.token)
      }
    } catch {
      // CSRF fetch failures surface as request failure on submit.
    }
  }, [])

  useEffect(() => {
    fetchCsrfToken()
  }, [fetchCsrfToken])

  if (!token) {
    return (
      <AuthPage art="burnt" title="This link doesn&rsquo;t work" intro="This password reset link is invalid or has expired.">
        <Button size="lg" asChild>
          <Link href="/auth/forgot-password">Request a new link</Link>
        </Button>
      </AuthPage>
    )
  }

  if (success) {
    return (
      <AuthPage art="key" title="Password changed" intro="Sign in with the new one.">
        <Button size="lg" asChild>
          <Link href="/auth/signin">Sign in</Link>
        </Button>
      </AuthPage>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("The two passwords don’t match. Type them again.")
      return
    }

    if (password.length < 8) {
      setError("Use at least 8 characters for the password.")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        body: JSON.stringify({ token, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong")
      }

      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthPage art="key" title="Set a new password">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          id="password"
          name="password"
          label="New password"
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
          label="New password again"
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
          {loading ? "Saving…" : "Save new password"}
        </Button>
      </form>
      <Link href="/auth/signin" className="link tap mt-5 font-semibold">
        Back to sign in
      </Link>
    </AuthPage>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center" role="status">Loading…</div>}>
      <ResetPasswordForm />
    </Suspense>
  )
}
