import Link from "next/link";
import { desc, eq, isNull, lte, and, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  customRequests,
  orders,
  productEnquiries,
  products,
} from "@/db/schema";
import { Price } from "@/components/ui/Price";
import { StatusPill } from "@/components/ui/StatusPill";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  type OrderStatus,
} from "@/modules/orders/state";

export default async function AdminDashboardPage() {
  const db = getDb();

  const [
    orderStats,
    paidRevenue,
    enquiryCount,
    customCount,
    lowStockCount,
    recentOrders,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(orders),
    db
      .select({ total: sql<number>`coalesce(sum(${orders.totalPaise}), 0)::int` })
      .from(orders)
      .where(eq(orders.paymentStatus, "paid")),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(productEnquiries)
      .where(eq(productEnquiries.status, "new")),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(customRequests)
      .where(eq(customRequests.status, "new")),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .where(
        and(
          isNull(products.archivedAt),
          eq(products.availability, "in_stock"),
          lte(products.stockQuantity, 2)
        )
      ),
    db
      .select()
      .from(orders)
      .orderBy(desc(orders.placedAt))
      .limit(8),
  ]);

  const metrics = [
    { label: "Total orders", value: String(orderStats[0]?.count ?? 0), href: "/admin/orders" },
    { label: "New product enquiries", value: String(enquiryCount[0]?.count ?? 0), href: "/admin/enquiries" },
    { label: "New custom requests", value: String(customCount[0]?.count ?? 0), href: "/admin/custom-requests" },
    { label: "Low stock items (<= 2)", value: String(lowStockCount[0]?.count ?? 0), href: "/admin/inventory" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="type-h1 text-ink">Dashboard</h1>
        <Link
          href="/admin/products/new"
          className="inline-flex min-h-[44px] items-center rounded-[4px] bg-indigo-vat px-4 text-[0.875rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
        >
          Add product
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <Link
            key={m.label}
            href={m.href}
            className="border border-cotton-200 bg-cotton-100 p-5 hover:border-indigo-vat"
          >
            <p className="text-[0.8125rem] font-bold text-ink-soft">{m.label}</p>
            <p className="tabular-nums mt-2 font-display text-[2rem] font-semibold text-ink">
              {m.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="border border-cotton-200 bg-cotton-100 p-5">
        <p className="text-[0.8125rem] font-bold text-ink-soft">
          Paid order revenue (live database total)
        </p>
        <p className="mt-1 font-display text-[1.75rem] font-semibold text-ink">
          <Price paise={paidRevenue[0]?.total ?? 0} />
        </p>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="type-h3 text-ink">Recent orders</h2>
          <Link
            href="/admin/orders"
            className="text-[0.875rem] font-bold text-indigo-vat underline underline-offset-4"
          >
            View all orders
          </Link>
        </div>

        <div className="overflow-x-auto border border-cotton-200 bg-cotton-50">
          <table className="w-full text-left text-[0.875rem]">
            <thead className="border-b border-cotton-200 bg-cotton-100 text-ink">
              <tr>
                <th className="px-4 py-3 font-bold">Order</th>
                <th className="px-4 py-3 font-bold">Customer</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Total</th>
                <th className="px-4 py-3 font-bold">Placed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cotton-200">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-ink-soft">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3 font-bold">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="tabular-nums text-indigo-vat underline underline-offset-4"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{order.contactName}</td>
                    <td className="px-4 py-3">
                      <StatusPill
                        label={
                          ORDER_STATUS_LABELS[order.status as OrderStatus] ??
                          order.status
                        }
                        tone={
                          ORDER_STATUS_TONES[order.status as OrderStatus] ??
                          "neutral"
                        }
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Price paise={order.totalPaise} />
                    </td>
                    <td className="px-4 py-3 text-ink-soft">
                      {new Date(order.placedAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
