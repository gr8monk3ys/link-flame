"use client"

import { useState } from "react"
import Link from "next/link"

import { SmallLabel } from "@/components/matchbox/Matchbox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { CONTACT } from "@/config/constants"
import { apiErrorMessage, csrfHeaders, fetchCsrfToken } from "@/lib/csrf-client"

// Answers that are already on the site, so nobody waits for a reply they do not need.
const ALREADY_ANSWERED = [
  { href: "/account/orders", question: "Where is my download?", answer: "In your orders, and in the email we sent." },
  { href: "/return-policy", question: "Can I get a refund?", answer: "Yes, for guides, within 30 days." },
  { href: "/write-for-us", question: "Can I write for the blog?", answer: "What we take, and what to send." },
] as const

const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again later."

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState(GENERIC_ERROR_MESSAGE)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus("loading")

    try {
      // /api/contact validates the CSRF double-submit token and answers 403
      // without it; fetch one per submit rather than on mount.
      const csrfToken = await fetchCsrfToken()
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: csrfHeaders(csrfToken, { "Content-Type": "application/json" }),
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => null)
        throw new Error(apiErrorMessage(data) ?? GENERIC_ERROR_MESSAGE)
      }

      setStatus("success")
      setFormData({ name: "", email: "", subject: "", message: "" })
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("Contact form error:", error)
      }
      setErrorMessage(error instanceof Error && error.message ? error.message : GENERIC_ERROR_MESSAGE)
      setStatus("error")
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <div className="grid items-start gap-x-20 gap-y-12 pb-20 lg:grid-cols-[1fr_1.35fr] lg:pt-6">
      <div>
        <SmallLabel art="letter" tone="red" className="mb-7 w-28 lg:w-44" />
        <h1>Write to the shop</h1>
        <p className="mt-5 max-w-md text-lg text-muted-foreground">
          A question, a problem with an order, a mistake on a page: send it here. We typically
          respond within 1-2 business days.
        </p>
        {/* Direct email, when the store has a support mailbox configured */}
        {CONTACT.supportEmail && (
          <p className="mt-4 max-w-md text-lg">
            You can also email{" "}
            <a href={`mailto:${CONTACT.supportEmail}`} className="link wrap-break-word font-bold">
              {CONTACT.supportEmail}
            </a>
            .
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 border-2 border-foreground p-5 sm:p-8 lg:row-span-2">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="mb-1.5 block font-bold">
              Name
            </label>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              maxLength={100}
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-1.5 block font-bold">
              Email
            </label>
            <Input
              type="email"
              id="email"
              name="email"
              autoComplete="email"
              spellCheck={false}
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div>
          <label htmlFor="subject" className="mb-1.5 block font-bold">
            Subject
          </label>
          <Input
            id="subject"
            name="subject"
            autoComplete="off"
            maxLength={200}
            value={formData.subject}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label htmlFor="message" className="mb-1.5 block font-bold">
            Message
          </label>
          {/* The limits the API checks, so the browser catches them first. */}
          <Textarea
            id="message"
            name="message"
            autoComplete="off"
            minLength={10}
            maxLength={2000}
            rows={7}
            aria-describedby="message-hint"
            value={formData.message}
            onChange={handleChange}
            required
          />
          <p id="message-hint" className="mt-2! text-muted-foreground">
            If it is about an order, add the order number.
          </p>
        </div>
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={status === "loading"}>
          {status === "loading" ? "Sending…" : "Send Message"}
        </Button>

        {status === "success" && (
          <p className="font-bold text-success" role="status">
            Thank you for your message! We&rsquo;ll get back to you soon.
          </p>
        )}
        {status === "error" && (
          <p className="font-bold text-destructive" role="alert">
            {errorMessage}
          </p>
        )}
      </form>

      <section aria-labelledby="answered-heading">
        <h2 id="answered-heading" className="text-card-title">
          Already answered
        </h2>
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {ALREADY_ANSWERED.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="group block py-3.5">
                <span className="block font-bold underline-offset-4 group-hover:underline">{item.question}</span>
                <span className="block text-muted-foreground">{item.answer}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/faq" className="link tap mt-3 font-bold">
          All questions
        </Link>
      </section>
    </div>
  )
}
