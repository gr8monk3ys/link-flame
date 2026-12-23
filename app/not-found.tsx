import Link from "next/link"

import { StatusPage } from "@/components/layout/status-page"
import { Button } from "@/components/ui/button"

const ELSEWHERE = [
  { href: "/swaps", label: "Checked swaps" },
  { href: "/free-guide", label: "The one-day count" },
  { href: "/blogs", label: "The blog" },
  { href: "/contact", label: "Tell us about a broken link" },
] as const

export default function NotFound() {
  return (
    <StatusPage title="There is no page here">
      <p className="mt-4 max-w-lg text-lg text-muted-foreground">
        It may have moved, or the link may have a typo in it.
      </p>
      <Button asChild size="lg" className="mt-7">
        <Link href="/guides">See the guides</Link>
      </Button>
      <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-1 border-t border-border pt-5">
        {ELSEWHERE.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="quiet-link tap font-bold">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </StatusPage>
  )
}
