"use client";

import * as React from "react";
import Link from "next/link";
import { Menu } from "lucide-react";

import { NavItem } from "@/types/nav";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/Logo";
import { MobileNav } from "@/components/mobile-nav";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

interface MainNavProps {
  className?: string;
  items?: NavItem[];
}

export function MainNav({ className, items }: MainNavProps) {
  // The desktop menu used to be gated on a `mounted` flag, so the server sent
  // an empty <div> and the links appeared a frame after hydration - the header
  // grew from 116x24 to 518x40 in front of the reader. Radix's NavigationMenu
  // renders the same markup on both sides, so there is nothing to gate on.
  const [showMobileMenu, setShowMobileMenu] = React.useState(false);

  return (
    <div className={cn("flex items-center gap-2 min-[360px]:gap-3 lg:gap-8", className)}>
      <button
        type="button"
        className="cta-secondary size-11 rounded-md lg:hidden"
        onClick={() => setShowMobileMenu((v) => !v)}
        aria-label={showMobileMenu ? "Close menu" : "Open menu"}
        aria-expanded={showMobileMenu}
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>
      <Link href="/" className="flex items-center">
        <Logo size={15} className="min-[360px]:hidden" />
        <Logo size={19} className="hidden min-[360px]:inline-flex sm:hidden" />
        <Logo size={24} className="hidden sm:inline-flex" />
      </Link>
      <div className="hidden lg:flex">
        {items ? (
          <NavigationMenu>
            <NavigationMenuList>
              {items.map((item) =>
                item.href ? (
                  <NavigationMenuItem key={item.title}>
                    <NavigationMenuLink asChild>
                      <Link href={item.href} className={navigationMenuTriggerStyle()}>
                        {item.title}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ) : item.items ? (
                  <NavigationMenuItem key={item.title}>
                    <NavigationMenuTrigger>{item.title}</NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <ul className="grid w-[600px] grid-cols-2 gap-1 p-3">
                        {item.items.map((subitem) =>
                          subitem.href ? (
                            <li key={subitem.title}>
                              <NavigationMenuLink asChild>
                                <Link
                                  href={subitem.href}
                                  className="block select-none rounded-sm p-3 hover:bg-accent"
                                >
                                  <span className="block font-bold">{subitem.title}</span>
                                  <span className="meta block">{subitem.description}</span>
                                </Link>
                              </NavigationMenuLink>
                            </li>
                          ) : null
                        )}
                      </ul>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                ) : null
              )}
            </NavigationMenuList>
          </NavigationMenu>
        ) : null}
      </div>
      {showMobileMenu && <MobileNav items={items} onClose={() => setShowMobileMenu(false)} />}
    </div>
  );
}
