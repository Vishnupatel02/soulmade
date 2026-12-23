"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormFields";
import { submitUpiReferenceAction } from "@/modules/orders/server";

export function UpiPaymentPanel({
  orderNumber,
  upiId,
  upiUri,
  genericUpiUri,
  upiAppLabel,
  existingReference,
  paymentStatus,
}: {
  orderNumber: string;
  upiId: string | null;
  upiUri: string | null;
  genericUpiUri: string | null;
  upiAppLabel: string;
  existingReference: string | null;
  paymentStatus: string;
}) {
  const [utr, setUtr] = useState(existingReference ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedRef, setSavedRef] = useState<string | null>(existingReference);
  const [copiedUpi, setCopiedUpi] = useState(false);

  if (paymentStatus === "paid") {
    return (
      <div className="border border-pistachio/40 bg-cotton-50 p-4 text-[0.9375rem] text-pistachio font-bold">
        Payment confirmed by the owner.
      </div>
    );
  }

  async function handleSaveUtr(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await submitUpiReferenceAction({
      orderNumber,
      upiReference: utr,
    });
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSavedRef(utr.trim().toUpperCase());
  }

  async function copyUpiId() {
    if (!upiId) return;
    try {
      await navigator.clipboard.writeText(upiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div className="space-y-4 border border-cotton-200 bg-cotton-50 p-5">
      <h2 className="type-h3 text-ink">Complete your UPI payment</h2>
      <p className="text-[0.875rem] text-ink-soft">
        Status: <strong className="text-ink">Awaiting UPI confirmation</strong>.
        Opening a UPI app does not automatically mark your order paid. The owner
        verifies every received payment manually.
      </p>

      {upiUri && upiId ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-3">
            <a
              href={upiUri}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-indigo-vat px-5 text-[0.875rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover"
            >
              Open {upiAppLabel} to pay
            </a>
            {genericUpiUri && genericUpiUri !== upiUri && (
              <a
                href={genericUpiUri}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-cotton-200 bg-cotton-100 px-4 text-[0.875rem] font-bold text-ink hover:bg-cotton-200"
              >
                Use another UPI app
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[0.875rem]">
            <span>
              UPI ID: <strong className="tabular-nums text-ink">{upiId}</strong>
            </span>
            <button
              type="button"
              onClick={copyUpiId}
              className="font-bold text-indigo-vat underline underline-offset-4"
            >
              {copiedUpi ? "Copied" : "Copy UPI ID"}
            </button>
          </div>
          <p className="text-[0.8125rem] text-ink-soft">
            On desktop, copy the UPI ID above and pay the exact order total from
            your phone, including order number{" "}
            <strong className="text-ink">{orderNumber}</strong> in the payment
            note.
          </p>
        </div>
      ) : (
        <p className="border border-dashed border-cotton-200 bg-cotton-100 p-3 text-[0.875rem] text-ink-soft">
          Merchant UPI details have not been configured in admin settings yet.
          Your order is safely saved as awaiting payment, and the owner will
          share payment instructions directly.
        </p>
      )}

      <form onSubmit={handleSaveUtr} className="space-y-3 border-t border-cotton-200 pt-4">
        <TextField
          id="upi-utr"
          label="UTR / UPI transaction reference number (after paying)"
          placeholder="Example: 435612345678"
          helperText="Helps the owner verify your payment quickly. Submitting a reference keeps the order pending until confirmed."
          value={utr}
          onChange={(e) => setUtr(e.target.value)}
        />
        {error && (
          <p role="alert" className="text-[0.875rem] text-madder">
            {error}
          </p>
        )}
        {savedRef && (
          <p role="status" className="text-[0.875rem] text-pistachio font-bold">
            Reference {savedRef} saved (still awaiting owner confirmation).
          </p>
        )}
        <Button type="submit" variant="secondary" isLoading={saving}>
          Submit UTR reference
        </Button>
      </form>
    </div>
  );
}
