"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormFields";
import { Price } from "@/components/ui/Price";
import { StatusPill } from "@/components/ui/StatusPill";
import { StitchDivider } from "@/components/ui/StitchDivider";
import { lookupOrderForTrackingAction } from "@/modules/orders/server";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  type OrderStatus,
} from "@/modules/orders/state";

type TrackedOrder = Extract<
  Awaited<ReturnType<typeof lookupOrderForTrackingAction>>,
  { ok: true }
>["order"];

export function TrackOrderForm() {
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);
    const res = await lookupOrderForTrackingAction({ orderNumber, contact });
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setOrder(res.order);
  }

  return (
    <div className="max-w-[64ch] space-y-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 border border-cotton-200 bg-cotton-100 p-6"
      >
        {error && (
          <p
            role="alert"
            className="border border-madder/40 bg-cotton-50 p-3 text-[0.875rem] text-madder"
          >
            {error}
          </p>
        )}
        <TextField
          id="track-order-number"
          label="Order number"
          placeholder="HM-2026-XXXXXX"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
        />
        <TextField
          id="track-contact"
          label="Phone number or email used at checkout"
          required
          value={contact}
          onChange={(e) => setContact(e.target.value)}
        />
        <Button type="submit" variant="primary" isLoading={loading}>
          Find order
        </Button>
      </form>

      {order && (
        <div className="space-y-5 border border-cotton-200 bg-cotton-100 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[0.8125rem] font-bold text-ink-soft">Order</p>
              <p className="tabular-nums font-display text-[1.4rem] font-semibold text-ink">
                {order.orderNumber}
              </p>
            </div>
            <StatusPill
              label={
                ORDER_STATUS_LABELS[order.status as OrderStatus] ?? order.status
              }
              tone={ORDER_STATUS_TONES[order.status as OrderStatus] ?? "neutral"}
            />
          </div>

          <div className="text-[0.9375rem] text-ink-soft">
            <p>
              Payment status: <strong className="text-ink">{order.paymentStatus}</strong>
            </p>
            <p>
              Total: <Price paise={order.totalPaise} className="font-bold text-ink" />
            </p>
            {order.trackingNumber && (
              <p className="mt-1">
                Courier tracking:{" "}
                {order.trackingUrl ? (
                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-indigo-vat underline underline-offset-4"
                  >
                    {order.trackingNumber}
                  </a>
                ) : (
                  <strong className="text-ink">{order.trackingNumber}</strong>
                )}
              </p>
            )}
          </div>

          <StitchDivider />

          <div className="space-y-2">
            <h2 className="text-[0.9375rem] font-bold text-ink">Items</h2>
            <ul className="space-y-1 text-[0.9375rem]">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex justify-between gap-4">
                  <span>
                    {item.productName} x {item.quantity}
                  </span>
                  <Price paise={item.lineTotalPaise} />
                </li>
              ))}
            </ul>
          </div>

          <StitchDivider />

          <div className="space-y-2">
            <h2 className="text-[0.9375rem] font-bold text-ink">
              Status history
            </h2>
            <ul className="space-y-2 text-[0.875rem]">
              {order.history.map((entry, idx) => (
                <li key={idx} className="border-l-2 border-cotton-200 pl-3">
                  <p className="font-bold text-ink">
                    {ORDER_STATUS_LABELS[entry.toStatus as OrderStatus] ??
                      entry.toStatus}
                  </p>
                  {entry.note && <p className="text-ink-soft">{entry.note}</p>}
                  <p className="text-[0.8125rem] text-ink-soft">
                    {new Date(entry.createdAt).toLocaleString("en-IN")}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
