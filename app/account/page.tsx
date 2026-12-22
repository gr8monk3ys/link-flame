"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { AccountSpinner, GuideBand, Notice, SignInNeeded } from "@/components/account/AccountParts";
import { DownloadList, type DownloadItem } from "@/components/account/DownloadList";
import { OrderRow } from "@/components/account/OrderRow";
import { hasGuide, hasLiveDownloads, itemTitles, type OrderSummary } from "@/components/account/orders";
import { isGuideImage } from "@/components/matchbox/labels";
import { Button } from "@/components/ui/button";
import { formatDate, formatNumber, formatPrice } from "@/lib/utils";

interface AccountData {
  orders: OrderSummary[];
  orderTotal: number;
  /** The newest order with a guide in it, and its files. */
  latest: OrderSummary | null;
  downloads: DownloadItem[];
}

async function getJson(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}

async function loadOrders(): Promise<AccountData> {
  const list = await getJson("/api/orders?limit=5");
  const orders: OrderSummary[] = list.data ?? [];
  const latest = orders.find((order) => hasGuide(order) && hasLiveDownloads(order.status)) ?? null;
  const detail = latest ? await getJson(`/api/orders/${latest.id}`) : null;
  return {
    orders,
    orderTotal: list.meta?.pagination?.total ?? orders.length,
    latest,
    downloads: detail?.data?.downloads ?? [],
  };
}

export default function AccountPage() {
  const { data: session, status } = useSession();
  const isSignedIn = !!session;
  const [data, setData] = useState<AccountData | null>(null);
  const [failed, setFailed] = useState(false);
  const [points, setPoints] = useState<{ available: number; worth: number } | null>(null);

  useEffect(() => {
    if (!isSignedIn) return;
    loadOrders().then(setData, () => setFailed(true));
    getJson("/api/loyalty/balance").then(
      ({ data }) => setPoints({ available: data.availablePoints, worth: data.maxDiscount }),
      () => undefined // The row falls back to its description.
    );
  }, [isSignedIn]);

  if (status === "loading") return <AccountSpinner />;
  if (!isSignedIn) return <SignInNeeded to="see your account" callbackUrl="/account" />;

  const heading = <h1 className="wrap-anywhere">Welcome, {session.user?.name || "friend"}</h1>;
  const latest = data?.latest ?? null;
  const guide = latest?.items.find((item) => isGuideImage(item.product.image))?.title ?? "";
  const others = data?.orders.filter((order) => order.id !== latest?.id) ?? [];

  const rows = [
    {
      title: "Orders",
      href: "/account/orders",
      detail: data?.orderTotal
        ? `${formatNumber(data.orderTotal)} so far, with receipts and downloads`
        : "Receipts and downloads",
    },
    {
      title: "Points",
      href: "/account/loyalty",
      detail: points
        ? `${formatNumber(points.available)} points, worth ${formatPrice(points.worth)} off`
        : "What you have and what it is worth",
    },
    { title: "Wishlists", href: "/account/saved", detail: "Things you saved for later" },
    { title: "Subscriptions", href: "/account/subscriptions", detail: "Skip, pause or cancel a repeat order" },
    { title: "Your impact", href: "/account/impact", detail: "What we can count, and what we cannot" },
    { title: "Settings", href: "/account/settings", detail: session.user?.email || "Name, email and password" },
  ];

  return (
    <div className="pb-20">
      {latest ? (
        <GuideBand guide={guide}>
          {heading}
          <h2 className="mt-6 text-card-title">Your newest order</h2>
          <p className="mt-1! text-lg">
            {itemTitles(latest)}, bought {formatDate(latest.createdAt, "long")}.
          </p>
          <div className="mt-5">
            {data && data.downloads.length > 0 ? (
              <>
                <DownloadList downloads={data.downloads} />
                <Link href={`/account/orders/${latest.id}`} className="link tap mt-4 font-semibold">
                  See the order
                </Link>
              </>
            ) : (
              <Button asChild size="lg">
                <Link href={`/account/orders/${latest.id}`}>Open the order</Link>
              </Button>
            )}
          </div>
        </GuideBand>
      ) : (
        <>
          {heading}
          {failed ? (
            <p className="text-lg" role="alert">
              Your orders did not load.{" "}
              <Link href="/account/orders" className="link font-bold">
                Try the orders page
              </Link>
              .
            </p>
          ) : !data ? (
            <AccountSpinner label="Loading your orders…" />
          ) : others.length === 0 ? (
            <Notice
              as="h2"
              art="bag"
              title="No orders yet"
              className="mt-6"
              action={
                <Button asChild size="lg">
                  <Link href="/guides">See the guides</Link>
                </Button>
              }
            >
              The guides are free now, so you can download them without an order.
            </Notice>
          ) : null}
        </>
      )}

      {others.length > 0 && (
        <section aria-labelledby="others-heading" className="pt-12 lg:pt-16">
          <h2 id="others-heading">{latest ? "Your other orders" : "Your orders"}</h2>
          <ul className="mt-5 divide-y divide-border border-y-2 border-foreground">
            {others.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="rest-heading" className="pt-12 lg:pt-16">
        <h2 id="rest-heading">The rest of your account</h2>
        <ul className="mt-5 divide-y divide-border border-y-2 border-foreground">
          {rows.map((row) => (
            <li key={row.href}>
              <Link href={row.href} className="group grid gap-x-10 py-4 sm:grid-cols-[14rem_1fr] sm:items-baseline">
                <span className="text-xl font-bold underline-offset-4 group-hover:underline">{row.title}</span>
                <span className="wrap-anywhere text-muted-foreground">{row.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/auth/signout" className="link tap mt-6 font-semibold">
          Sign out
        </Link>
      </section>
    </div>
  );
}
