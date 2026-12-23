import Link from "next/link"

import { ProductThumb } from "@/components/matchbox/ProductThumb"
import { guidesOnly, itemTitles, orderNumber, paymentNote, type OrderSummary } from "@/components/account/orders"
import { formatDate, formatPrice } from "@/lib/utils"

/** One order in a list. The row is the link; its page has the downloads. */
export function OrderRow({ order }: { order: OrderSummary }) {
  const first = order.items[0]
  const payment = paymentNote(order.status)
  // A download has no delivery, so it gets no delivery status.
  const state = payment ?? (guidesOnly(order) ? null : order.shippingStatusLabel)

  return (
    <li>
      <Link
        href={`/account/orders/${order.id}`}
        className="group grid grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-1 py-5 sm:grid-cols-[6rem_1fr_auto] sm:gap-x-6"
      >
        {first && <ProductThumb title={first.title} image={first.product.image} className="w-full self-start" />}
        <span className="min-w-0">
          <span className="block wrap-break-word text-xl font-bold leading-snug underline-offset-4 group-hover:underline">
            {itemTitles(order)}
          </span>
          <span className="mt-1 block text-muted-foreground">
            {formatDate(order.createdAt, "long")}, order #<span translate="no">{orderNumber(order.id)}</span>
          </span>
          {state && <span className="mt-0.5 block font-bold">{state}</span>}
          {order.trackingNumber && (
            <span className="mt-0.5 block wrap-anywhere text-muted-foreground">
              Tracking number <span translate="no">{order.trackingNumber}</span>
            </span>
          )}
          {order.isGift && (
            <span className="mt-0.5 block text-muted-foreground">
              Gift{order.giftRecipientName ? ` for ${order.giftRecipientName}` : ""}
            </span>
          )}
        </span>
        <span className="col-start-2 text-lg font-bold tabular-nums sm:col-start-3 sm:text-right">
          {formatPrice(order.amount)}
        </span>
      </Link>
    </li>
  )
}
