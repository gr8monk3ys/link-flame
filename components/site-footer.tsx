import Link from "next/link"

import { Logo } from "@/components/brand/Logo"
import { CookieSettingsButton } from "@/components/layout/cookie-consent"
import { Icons } from "@/components/shared/icons"
import { NewsletterSignup } from "@/components/shared/newsletter-signup"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

interface SiteFooterProps {
  className?: string
}

const COLUMNS = [
  {
    title: "Start here",
    links: [
      { href: "/guides", label: "Free guides" },
      { href: "/swaps", label: "Checked swaps" },
      { href: "/free-guide", label: "The one-day count" },
      { href: "/quiz", label: "Find your swap" },
      { href: "/account/orders", label: "Your orders" },
    ],
  },
  {
    title: "Learn",
    links: [
      { href: "/guides-and-tips/green-home", label: "Home and garden" },
      { href: "/guides-and-tips/zero-waste", label: "Zero waste" },
      { href: "/guides-and-tips/fashion-beauty", label: "Clothes and beauty" },
      { href: "/guides-and-tips/sustainable-travel", label: "Travel" },
      { href: "/blogs", label: "Blog" },
    ],
  },
  {
    title: "Link Flame",
    links: [
      { href: "/about-us", label: "About us" },
      { href: "/sustainability", label: "What we stand for" },
      { href: "/community/join", label: "Join the community" },
      { href: "/write-for-us", label: "Write for us" },
      { href: "/contact", label: "Contact" },
    ],
  },
]

const LEGAL_LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/shipping-policy", label: "Shipping" },
  { href: "/return-policy", label: "Returns" },
]

const SOCIAL = [
  { href: siteConfig.links.twitter, label: "Twitter", Icon: Icons.twitter },
  { href: siteConfig.links.github, label: "GitHub", Icon: Icons.gitHub },
  { href: siteConfig.links.instagram, label: "Instagram", Icon: Icons.instagram },
]

const footerLink = "quiet-link tap"

/** The bottom of the box: the striker, then the maker's panel. */
export function SiteFooter({ className }: SiteFooterProps) {
  return (
    <footer className={cn("tone-teal", className)}>
      <div className="striker h-5" />
      <div className="container px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div className="max-w-md">
            <Link href="/" className="inline-flex">
              <Logo size={30} />
            </Link>
            <NewsletterSignup
              className="mt-7"
              description="An email when a new guide or a checked swap is ready. No schedule, and you can unsubscribe any time."
            />
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h3>{column.title}</h3>
                <ul className="mt-3 sm:space-y-1.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={footerLink}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-x-8 gap-y-4 border-t-2 border-border pt-6 md:flex-row md:items-center md:justify-between">
          <p className="text-base">
            &copy; {new Date().getFullYear()} {siteConfig.name}. Built by{" "}
            <a href="https://lscaturchio.xyz" className="link">
              Lorenzo Scaturchio
            </a>
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            {LEGAL_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={footerLink}>
                {link.label}
              </Link>
            ))}
            <CookieSettingsButton className={footerLink} />
            {SOCIAL.map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" className={footerLink}>
                <Icon className="size-5" />
                <span className="sr-only">{label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
