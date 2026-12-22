import Link from "next/link"

import { StatusPage } from "@/components/layout/status-page"
import { Button } from "@/components/ui/button"

export default function ProductNotFound() {
  return (
    <StatusPage title="We do not sell this" art="bag">
      <p className="mt-4 max-w-lg text-lg text-muted-foreground">
        This product does not exist, or it is no longer for sale. If you bought it while signed in,{" "}
        <Link href="/account/orders" className="link text-foreground">
          your order
        </Link>{" "}
        is still in your account.
      </p>
      <Button asChild size="lg" className="mt-7">
        <Link href="/products">See what we do sell</Link>
      </Button>
    </StatusPage>
  )
}
