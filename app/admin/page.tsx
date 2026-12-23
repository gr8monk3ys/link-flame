import { prisma } from '@/lib/prisma';

// Render at request time — DB not available during Vercel build
export const dynamic = 'force-dynamic';

import { formatPrice, formatDate } from "@/lib/utils";

function Stat({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-3">
      <dt>{title}</dt>
      <dd className="text-xl font-bold tabular-nums">{value}</dd>
    </div>
  );
}

export default async function AdminDashboard() {
  // Fetch analytics data
  const [
    totalRevenue,
    totalOrders,
    totalUsers,
    totalProducts,
    totalBlogPosts,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    // Total revenue
    prisma.order.aggregate({
      _sum: { amount: true },
      where: { status: 'paid' },
    }),
    // Total orders
    prisma.order.count(),
    // Total users
    prisma.user.count(),
    // Total products
    prisma.product.count(),
    // Total blog posts
    prisma.blogPost.count(),
    // Recent orders
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
    }),
    // Low stock products
    prisma.product.findMany({
      where: { inventory: { lte: 5 } },
      take: 5,
      orderBy: { inventory: 'asc' },
    }),
  ]);

  // Calculate stats
  const revenue = Number(totalRevenue._sum.amount) || 0;
  const avgOrderValue = totalOrders > 0 ? revenue / totalOrders : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1>Dashboard</h1>
        <p className="mt-3! text-muted-foreground">
          Welcome back! Here&rsquo;s what&rsquo;s happening with your store.
        </p>
      </div>

      <dl className="grid gap-x-12 border-t-2 border-foreground md:grid-cols-2">
        <Stat title="Total Revenue" value={formatPrice(revenue)} />
        <Stat title="Total Orders" value={totalOrders} />
        <Stat title="Average Order Value" value={formatPrice(avgOrderValue)} />
        <Stat title="Total Users" value={totalUsers} />
        <Stat title="Products" value={totalProducts} />
        <Stat title="Blog Posts" value={totalBlogPosts} />
      </dl>

      {/* Recent Orders */}
      <div>
        <h2>Recent Orders</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full tabular-nums">
            <thead className="border-b-2 border-foreground">
              <tr>
                <th className="px-3 py-3 text-left font-bold first:pl-0">
                  Order ID
                </th>
                <th className="px-3 py-3 text-left font-bold first:pl-0">
                  Customer
                </th>
                <th className="px-3 py-3 text-left font-bold first:pl-0">
                  Total
                </th>
                <th className="px-3 py-3 text-left font-bold first:pl-0">
                  Status
                </th>
                <th className="px-3 py-3 text-left font-bold first:pl-0">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-3 first:pl-0 text-center text-muted-foreground">
                    No orders yet
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="whitespace-nowrap px-3 py-3 first:pl-0 font-medium text-foreground">
                      #{order.id}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 first:pl-0 text-foreground">
                      {order.customerName || 'Unknown'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 first:pl-0 text-foreground">
                      {formatPrice(order.amount)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 first:pl-0">
                      <span
                        className={`inline-flex rounded-sm px-2 py-0.5 font-semibold ${
                          order.status === 'paid'
                            ? 'bg-success-muted text-success'
                            : 'bg-warning-muted text-warning'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 first:pl-0 text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="rounded-md bg-warning-muted p-5">
          <h2 className="text-card-title">Low Stock Alert</h2>
          <p className="mt-2!">The following products are running low on inventory:</p>
          <ul className="mt-2 list-inside list-disc">
            {lowStockProducts.map((product) => (
              <li key={product.id}>
                {product.title} - {product.inventory} left
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
