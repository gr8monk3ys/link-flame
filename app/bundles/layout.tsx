import type { ReactNode } from "react"

import { redirectWhenNothingForSale } from "@/lib/store-closed"

export const dynamic = "force-dynamic"

export default async function StoreLayout({ children }: { children: ReactNode }) {
  await redirectWhenNothingForSale()
  return children
}
