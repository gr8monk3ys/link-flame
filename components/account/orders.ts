import { isGuideImage } from "@/components/matchbox/labels"

/** One row of GET /api/orders, as far as the account pages read it. */
export interface OrderSummary {
  id: string
  amount: number
  status: string
  shippingStatus: string | null
  shippingStatusLabel: string
  createdAt: string
  trackingNumber: string | null
  itemCount: number
  isGift: boolean
  giftRecipientName: string | null
  items: Array<{
    id: string
    title: string
    quantity: number
    product: { id: string; image: string; title: string }
  }>
}

const PAYMENT_LABELS: Record<string, string> = {
  pending: "Payment pending",
  failed: "Payment failed",
  refunded: "Refunded",
  partially_refunded: "Partly refunded",
}

/** What happened to the money, or null when it is simply paid. */
export function paymentNote(status: string): string | null {
  if (status === "paid") return null
  return PAYMENT_LABELS[status] ?? status.charAt(0).toUpperCase() + status.slice(1)
}

/** Download links only work on these; the API returns none for the rest. */
export const hasLiveDownloads = (status: string) => status === "paid" || status === "partially_refunded"

/** The list endpoint has no fulfilment field, but guides carry guide artwork. */
export const hasGuide = (order: OrderSummary) => order.items.some((item) => isGuideImage(item.product.image))
export const guidesOnly = (order: OrderSummary) => order.items.every((item) => isGuideImage(item.product.image))

export const itemTitles = (order: OrderSummary) =>
  order.items.map((item) => (item.quantity > 1 ? `${item.title} (${item.quantity})` : item.title)).join(", ")

export const orderNumber = (id: string) => id.slice(0, 8)
