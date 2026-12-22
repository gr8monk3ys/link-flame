import { redirect } from "next/navigation"

import { forSaleWhere } from "@/lib/fulfillment"
import { prisma } from "@/lib/prisma"

/**
 * Store pages have nothing to show while no product is for sale, so they send
 * the visitor to the free guides. They open again by themselves as soon as
 * one product is for sale.
 */
export async function redirectWhenNothingForSale(): Promise<void> {
  // A database that cannot answer is not an empty shop: let the page say so.
  const products = await prisma.product.count({ where: forSaleWhere() }).catch(() => null)
  if (products === 0) redirect("/guides")
}
