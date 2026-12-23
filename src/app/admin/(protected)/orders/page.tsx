import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders } from "@/db/schema";
import { Price } from "@/components/ui/Price";
import { StatusPill } from "@/components/ui/StatusPill";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  type OrderStatus,
} from "@/modules/orders/state";

export default async function AdminOrdersPage() {
  const db = getDb();
  const rows = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.placedAt))
    .limit(100);

  return (
    <div className="space-y-6">
      <h1 className="type-h1 text-ink">Orders</h1>
      <div className="overflow-x-auto border border-cotton-200 bg-cotton-50">
        <table className="w-full text-left text-[0.875rem]">
          <thead className="border-b border-cotton-200 bg-cotton-100">
            <tr>
              <th className="px-4 py-3 font-bold">Order</th>
              <th className="px-4 py-3 font-bold">Customer</th>
              <th className="px-4 py-3 font-bold">Phone</th>
              <th className="px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3 font-bold">Payment</th>
              <th className="px-4 py-3 font-bold">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cotton-200">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-ink-soft">
                  No orders yet.
                </td>
              </tr>
            ) : (
              rows.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="tabular-nums font-bold text-indigo-vat underline underline-offset-4"
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{order.contactName}</td>
                  <td className="tabular-nums px-4 py-3 text-ink-soft">
                    {order.contactPhone}
                  </td>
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
                  <td className="px-4 py-3 text-ink-soft">
                    {order.paymentMethod} ({order.paymentStatus})
                  </td>
                  <td className="px-4 py-3 font-bold">
                    <Price paise={order.totalPaise} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
