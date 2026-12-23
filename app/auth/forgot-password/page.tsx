"use client"

import { useState } from "react"
import Link from "next/link"
import { AuthPage, Field, FormError } from "@/components/account/AuthPage"
import { Button } from "@/components/ui/button"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      // /api/csrf issues a double-submit cookie and works for signed-out
      // visitors, which is what this page always is.
      const csrfResponse = await fetch("/api/csrf", { cache: "no-store" })
      if (!csrfResponse.ok) throw new Error("Failed to get CSRF token")
      const { token } = await csrfResponse.json()

      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-Token": token },
        body: JSON.stringify({ email }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Something went wrong")
      }

      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <AuthPage
        art="letter"
        title="Check your email"
        intro={
          <>
            If an account exists for <strong className="wrap-anywhere text-foreground">{email}</strong>, we&rsquo;ve
            sent a password reset link. Check your inbox and spam folder. The link expires in 1 hour.
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button variant="outline" onClick={() => setSubmitted(false)}>
            Try another email
          </Button>
          <Link href="/auth/signin" className="link tap font-semibold">
            Back to sign in
          </Link>
        </div>
      </AuthPage>
    )
  }

  return (
    <AuthPage
      art="letter"
      title="Forgot your password?"
      intro="Enter your email address and we&rsquo;ll send you a link to set a new one."
    >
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
        <FormError>{error}</FormError>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Sending…" : "Send reset link"}
        </Button>
      </form>
      <Link href="/auth/signin" className="link tap mt-5 font-semibold">
        Back to sign in
      </Link>
    </AuthPage>
  )
}
