import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orderItems, orders, orderStatusHistory } from "@/db/schema";
import { Price } from "@/components/ui/Price";
import { StatusPill } from "@/components/ui/StatusPill";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  type OrderStatus,
} from "@/modules/orders/state";
import { AdminOrderStatusForm } from "@/components/admin/AdminOrderStatusForm";
import { DeleteOrderButton } from "@/components/admin/DeleteOrderButton";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = getDb();
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) notFound();

  const [items, history] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    db
      .select()
      .from(orderStatusHistory)
      .where(eq(orderStatusHistory.orderId, order.id))
      .orderBy(asc(orderStatusHistory.createdAt)),
  ]);

  const addr = order.shippingAddress;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="tabular-nums type-h1 text-ink">{order.orderNumber}</h1>
          <StatusPill
            label={ORDER_STATUS_LABELS[order.status as OrderStatus] ?? order.status}
            tone={ORDER_STATUS_TONES[order.status as OrderStatus] ?? "neutral"}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/orders"
            className="text-[0.875rem] font-bold text-indigo-vat underline underline-offset-4"
          >
            Back to orders
          </Link>
          <DeleteOrderButton
            orderId={order.id}
            orderNumber={order.orderNumber}
            redirectAfter
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-2 border border-cotton-200 bg-cotton-100 p-5 text-[0.9375rem]">
          <h2 className="type-h3 text-ink">Customer</h2>
          <p><strong>{order.contactName}</strong></p>
          <p className="tabular-nums">{order.contactPhone}</p>
          {order.contactEmail && <p>{order.contactEmail}</p>}
          <p className="pt-2 text-ink-soft">
            {addr.line1}
            {addr.line2 ? `, ${addr.line2}` : ""}
            <br />
            {addr.city}, {addr.state} {addr.pincode}, {addr.country}
          </p>
          {order.orderNote && (
            <p className="pt-2 text-ink-soft">
              <strong className="text-ink">Note:</strong> {order.orderNote}
            </p>
          )}
        </div>

        <div className="space-y-3 border border-cotton-200 bg-cotton-100 p-5 text-[0.9375rem]">
          <h2 className="type-h3 text-ink">Items and totals</h2>
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <div>
                  <p className="font-bold">{item.productName} x {item.quantity}</p>
                  {item.customisation && item.customisation.length > 0 && (
                    <p className="text-[0.8125rem] text-ink-soft">
                      {item.customisation
                        .map((c) => `${c.optionName}: ${c.valueLabel}`)
                        .join(", ")}
                    </p>
                  )}
                </div>
                <Price paise={item.lineTotalPaise} />
              </li>
            ))}
          </ul>
          <div className="border-t border-cotton-200 pt-3 space-y-1">
            <div className="flex justify-between text-ink-soft">
              <span>Subtotal</span>
              <Price paise={order.subtotalPaise} />
            </div>
            <div className="flex justify-between text-ink-soft">
              <span>Shipping</span>
              <Price paise={order.shippingPaise} />
            </div>
            <div className="flex justify-between font-bold text-ink">
              <span>Total</span>
              <Price paise={order.totalPaise} />
            </div>
            <p className="pt-1 text-[0.8125rem] text-ink-soft">
              Method: {order.paymentMethod} | Payment status: {order.paymentStatus}
            </p>
            {order.upiApp && (
              <p className="text-[0.8125rem] text-ink-soft">
                Selected UPI app: <strong className="text-ink">{order.upiApp}</strong>
              </p>
            )}
            {order.upiReference && (
              <p className="text-[0.8125rem] text-ink-soft">
                Submitted UTR / Ref:{" "}
                <strong className="tabular-nums text-ink">{order.upiReference}</strong>{" "}
                (verify in your bank/UPI app before marking Paid)
              </p>
            )}
          </div>
        </div>
      </div>

      <AdminOrderStatusForm
        orderId={order.id}
        currentStatus={order.status as OrderStatus}
        currentTrackingNumber={order.trackingNumber}
        currentTrackingUrl={order.trackingUrl}
      />

      <section className="space-y-3">
        <h2 className="type-h3 text-ink">Status history</h2>
        <ul className="space-y-2 border border-cotton-200 bg-cotton-50 p-5 text-[0.875rem]">
          {history.map((h) => (
            <li key={h.id} className="border-l-2 border-cotton-200 pl-3">
              <p className="font-bold">
                {ORDER_STATUS_LABELS[h.toStatus as OrderStatus] ?? h.toStatus}{" "}
                <span className="font-normal text-ink-soft">by {h.changedBy}</span>
              </p>
              {h.note && <p className="text-ink-soft">{h.note}</p>}
              <p className="text-[0.8125rem] text-ink-soft">
                {new Date(h.createdAt).toLocaleString("en-IN")}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
