import { Suspense } from "react"

import { AccountLink } from "@/components/account-link"
import { AnnouncementBar } from "@/components/announcement-bar"
import { CartLink } from "@/components/cart-link"
import { MainNav } from "@/components/main-nav"
import { HeaderSearch } from "@/components/search/HeaderSearch"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

interface SiteHeaderProps {
  className?: string
}

/** Sticky, opaque, and closed by one solid line. The strip above it scrolls away. */
export function SiteHeader({ className }: SiteHeaderProps) {
  return (
    <>
      <AnnouncementBar />
      <header
        className={cn(
          "sticky top-0 z-40 w-full border-b-[3px] border-foreground bg-background",
          className
        )}
      >
        <div className="container flex h-18 items-center justify-between gap-2 px-2 min-[360px]:gap-3 min-[360px]:px-4 sm:px-6 lg:px-8">
          <MainNav items={siteConfig.mainNav} />
          <nav className="flex items-center gap-1 min-[360px]:gap-2" aria-label="Account and cart">
            <Suspense
              fallback={<span aria-hidden="true" className="inline-flex size-11 lg:w-40" />}
            >
              <HeaderSearch />
            </Suspense>
            <AccountLink />
            <CartLink />
          </nav>
        </div>
      </header>
    </>
  )
}
