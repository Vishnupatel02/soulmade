"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/FormFields";
import { updateOrderStatusAction } from "@/modules/admin/actions";
import {
  ALLOWED_ORDER_TRANSITIONS,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/modules/orders/state";

export function AdminOrderStatusForm({
  orderId,
  currentStatus,
  currentTrackingNumber,
  currentTrackingUrl,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  currentTrackingNumber: string | null;
  currentTrackingUrl: string | null;
}) {
  const router = useRouter();
  const allowed = ALLOWED_ORDER_TRANSITIONS[currentStatus];
  const [toStatus, setToStatus] = useState<OrderStatus>(allowed[0] ?? currentStatus);
  const [note, setNote] = useState("");
  const [trackingNumber, setTrackingNumber] = useState(currentTrackingNumber ?? "");
  const [trackingUrl, setTrackingUrl] = useState(currentTrackingUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const options = [currentStatus, ...allowed].map((s) => ({
    value: s,
    label: ORDER_STATUS_LABELS[s] ?? s,
  }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await updateOrderStatusAction({
        orderId,
        toStatus,
        note,
        trackingNumber,
        trackingUrl,
      });
      if (!res.ok) {
        setError(res.error ?? "Failed to update order.");
        return;
      }
      setSaved(true);
      setNote("");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border border-cotton-200 bg-cotton-100 p-5"
    >
      <h2 className="type-h3 text-ink">Update order status</h2>
      {error && <p role="alert" className="text-[0.875rem] text-madder">{error}</p>}
      {saved && <p role="status" className="text-[0.875rem] font-bold text-pistachio">Order updated.</p>}

      <SelectField
        id="ord-status"
        label="New status"
        value={toStatus}
        onChange={(e) => setToStatus(e.target.value as OrderStatus)}
        options={options}
      />
      <TextField
        id="ord-note"
        label="Note for history (optional)"
        placeholder="For example: UPI payment received, dispatched via India Post"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          id="ord-track-num"
          label="Courier tracking number (optional)"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
        />
        <TextField
          id="ord-track-url"
          label="Tracking URL (https:// optional)"
          value={trackingUrl}
          onChange={(e) => setTrackingUrl(e.target.value)}
        />
      </div>
      <Button type="submit" variant="primary" isLoading={saving}>
        Save update
      </Button>
    </form>
  );
}
