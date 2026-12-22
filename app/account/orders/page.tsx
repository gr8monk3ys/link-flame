"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { AccountSpinner, BackLink, Notice, SignInNeeded } from "@/components/account/AccountParts";
import { OrderRow } from "@/components/account/OrderRow";
import { guidesOnly, hasGuide, type OrderSummary } from "@/components/account/orders";
import { Button } from "@/components/ui/button";

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const isLoaded = status !== "loading";
  const isSignedIn = !!session;
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams({ limit: "50" });
      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }
      const response = await fetch(`/api/orders?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Couldn’t load your orders. Refresh the page to try again.");
      }
      const data = await response.json();
      setOrders(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetchOrders();
    }
  }, [isLoaded, isSignedIn, fetchOrders]);

  if (!isLoaded) return <AccountSpinner />;
  if (!isSignedIn) return <SignInNeeded to="see your orders" callbackUrl="/account/orders" />;

  // Only parcels have a delivery status, so the filter shows up with the first one.
  const showFilter = statusFilter !== "all" || orders.some((order) => !guidesOnly(order));

  return (
    <div className="pb-20">
      <BackLink />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <h1>Your orders</h1>
        {showFilter && (
          <label className="flex items-center gap-3 font-bold">
            Show
            <select
              name="statusFilter"
              aria-label="Filter orders by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field h-11 rounded-md px-3 font-normal"
            >
              <option value="all">All orders</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="in_transit">In transit</option>
              <option value="out_for_delivery">Out for delivery</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
        )}
      </div>

      {loading ? (
        <AccountSpinner label="Loading orders…" />
      ) : error ? (
        <Notice
          as="h2"
          art="burnt"
          title="Your orders did not load"
          className="mt-6"
          action={
            <Button size="lg" onClick={fetchOrders}>
              Try again
            </Button>
          }
        >
          <span role="alert">{error}</span>
        </Notice>
      ) : orders.length === 0 ? (
        statusFilter === "all" ? (
          <Notice
            as="h2"
            art="bag"
            title="No orders yet"
            className="mt-6"
            action={
              <Button asChild size="lg">
                <Link href="/products">See the guides</Link>
              </Button>
            }
          >
            You haven&rsquo;t placed an order yet. When you do, its receipt and downloads will be here.
          </Notice>
        ) : (
          <div className="mt-8">
            <p className="text-lg">No orders with that status.</p>
            <Button variant="outline" className="mt-4" onClick={() => setStatusFilter("all")}>
              Show all orders
            </Button>
          </div>
        )
      ) : (
        <>
          {orders.some(hasGuide) && (
            <p className="mt-4! text-lg text-muted-foreground">Open an order to download its guides again.</p>
          )}
          <ul className="mt-6 divide-y divide-border border-y-2 border-foreground">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
