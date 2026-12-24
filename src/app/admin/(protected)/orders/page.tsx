import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders, paymentAttempts } from "@/db/schema";
import { AdminPaymentAttemptsClient } from "@/components/admin/AdminPaymentAttemptsClient";
import { DeleteOrderButton } from "@/components/admin/DeleteOrderButton";
import { Price } from "@/components/ui/Price";
import { StatusPill } from "@/components/ui/StatusPill";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  type OrderStatus,
} from "@/modules/orders/state";

export default async function AdminOrdersPage() {
  const db = getDb();
  const [rows, pendingAttempts] = await Promise.all([
    db.select().from(orders).orderBy(desc(orders.placedAt)).limit(100),
    db
      .select()
      .from(paymentAttempts)
      .where(eq(paymentAttempts.status, "pending_verification"))
      .orderBy(desc(paymentAttempts.createdAt))
      .limit(50),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="type-h1 text-ink">Orders</h1>

      <AdminPaymentAttemptsClient
        attempts={pendingAttempts.map((a) => ({
          id: a.id,
          attemptReference: a.attemptReference,
          contactName: a.contactName,
          contactPhone: a.contactPhone,
          totalPaise: a.totalPaise,
          upiApp: a.upiApp,
          upiReference: a.upiReference,
          itemCount: a.items.reduce((sum, i) => sum + i.quantity, 0),
          createdAt: a.createdAt.toISOString(),
        }))}
      />

      {/* Mobile stacked cards */}
      <div className="space-y-3 md:hidden">
        {rows.length === 0 ? (
          <p className="border border-dashed border-cotton-200 bg-cotton-100 p-5 text-[0.9375rem] text-ink-soft">
            No orders yet.
          </p>
        ) : (
          rows.map((order) => (
            <div
              key={order.id}
              className="space-y-2 border border-cotton-200 bg-cotton-100 p-4"
            >
              <Link href={`/admin/orders/${order.id}`} prefetch={false} className="block space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="tabular-nums font-bold text-indigo-vat">
                    {order.orderNumber}
                  </p>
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
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[0.875rem]">
                  <span>{order.contactName}</span>
                  <Price paise={order.totalPaise} className="font-bold text-ink" />
                </div>
                <p className="text-[0.8125rem] text-ink-soft">
                  {order.contactPhone} · {order.paymentMethod} ({order.paymentStatus})
                </p>
              </Link>
              <div className="flex justify-end pt-1">
                <DeleteOrderButton
                  orderId={order.id}
                  orderNumber={order.orderNumber}
                  compact
                />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto border border-cotton-200 bg-cotton-50 md:block">
        <table className="w-full text-left text-[0.875rem]">
          <thead className="border-b border-cotton-200 bg-cotton-100">
            <tr>
              <th className="px-4 py-3 font-bold">Order</th>
              <th className="px-4 py-3 font-bold">Customer</th>
              <th className="px-4 py-3 font-bold">Phone</th>
              <th className="px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3 font-bold">Payment</th>
              <th className="px-4 py-3 font-bold">Total</th>
              <th className="px-4 py-3 font-bold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cotton-200">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-ink-soft">
                  No orders yet.
                </td>
              </tr>
            ) : (
              rows.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      prefetch={false}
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
                  <td className="px-4 py-3 text-right">
                    <DeleteOrderButton
                      orderId={order.id}
                      orderNumber={order.orderNumber}
                      compact
                    />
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
