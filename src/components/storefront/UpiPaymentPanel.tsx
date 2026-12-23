"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormFields";
import { submitUpiReferenceAction } from "@/modules/orders/server";
import { UPI_APP_OPTIONS, type UpiAppId } from "@/lib/payments/upi";
import { detectIsMobileClient } from "@/lib/device";

export function UpiPaymentPanel({
  orderNumber,
  amountFormatted,
  upiId,
  upiUri,
  qrDataUrl,
  initialIsMobile,
  initialUpiApp,
  existingReference,
  paymentStatus,
}: {
  orderNumber: string;
  amountFormatted: string;
  upiId: string | null;
  upiUri: string | null;
  qrDataUrl: string | null;
  initialIsMobile: boolean;
  initialUpiApp: UpiAppId;
  existingReference: string | null;
  paymentStatus: string;
}) {
  const [isMobile, setIsMobile] = useState(initialIsMobile);
  const [selectedApp, setSelectedApp] = useState<UpiAppId>(initialUpiApp);
  const [utr, setUtr] = useState(existingReference ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedRef, setSavedRef] = useState<string | null>(existingReference);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [attemptedLaunch, setAttemptedLaunch] = useState(false);

  useEffect(() => {
    const update = () => setIsMobile(detectIsMobileClient());
    update();
    const pointerMq = window.matchMedia("(pointer: coarse)");
    const widthMq = window.matchMedia("(max-width: 767px)");
    pointerMq.addEventListener("change", update);
    widthMq.addEventListener("change", update);
    return () => {
      pointerMq.removeEventListener("change", update);
      widthMq.removeEventListener("change", update);
    };
  }, []);

  if (paymentStatus === "paid") {
    return (
      <div className="border border-pistachio/40 bg-cotton-50 p-4 text-[0.9375rem] font-bold text-pistachio">
        Payment verified by the shop owner.
      </div>
    );
  }

  const selectedAppLabel =
    UPI_APP_OPTIONS.find((a) => a.id === selectedApp)?.label ?? "UPI app";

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
      <div className="space-y-1">
        <h2 className="type-h3 text-ink">Payment awaiting verification</h2>
        <p className="text-[0.875rem] text-ink-soft">
          Your order is saved with status{" "}
          <strong className="text-ink">awaiting payment</strong>. Displaying a
          QR code or opening a UPI app never confirms payment. The owner
          verifies every received payment manually.
        </p>
      </div>

      {!upiUri || !upiId ? (
        <div className="border border-dashed border-madder/40 bg-cotton-100 p-4 text-[0.875rem] text-ink">
          <p className="font-bold text-madder">
            Merchant UPI details are not configured yet
          </p>
          <p className="mt-1 text-ink-soft">
            No payment has been initiated. Add your real merchant UPI ID and
            payee name in <strong>/admin/settings</strong> to enable UPI QR and
            Pay Now payments. This order remains saved as awaiting payment.
          </p>
        </div>
      ) : isMobile ? (
        /* MOBILE ONLY: UPI app selection + upi://pay deep link. NEVER renders QR code. */
        <div className="space-y-4" data-payment-mode="mobile-upi">
          <div className="space-y-2">
            <p className="text-[0.8125rem] font-bold text-ink">
              Choose your UPI app
            </p>
            <div className="flex flex-wrap gap-2">
              {UPI_APP_OPTIONS.map((app) => (
                <label
                  key={app.id}
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[2px] border px-3 text-[0.875rem] ${
                    selectedApp === app.id
                      ? "border-indigo-vat bg-cotton-100 font-bold text-ink"
                      : "border-cotton-200 bg-cotton-50 text-ink"
                  }`}
                >
                  <input
                    type="radio"
                    name="confirmUpiApp"
                    value={app.id}
                    checked={selectedApp === app.id}
                    onChange={() => setSelectedApp(app.id)}
                  />
                  <span>{app.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={upiUri}
              onClick={() => setAttemptedLaunch(true)}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[4px] bg-indigo-vat px-6 text-[0.9375rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover sm:w-auto"
            >
              Pay Now with {selectedAppLabel} ({amountFormatted})
            </a>
            <button
              type="button"
              onClick={copyUpiId}
              className="inline-flex min-h-[44px] items-center rounded-[4px] border border-cotton-200 bg-cotton-100 px-4 text-[0.875rem] font-bold text-ink hover:bg-cotton-200"
            >
              {copiedUpi ? "UPI ID copied" : "Copy UPI ID"}
            </button>
          </div>

          <p className="text-[0.875rem] text-ink-soft">
            Payee UPI ID:{" "}
            <strong className="tabular-nums text-ink">{upiId}</strong>
          </p>

          {attemptedLaunch && (
            <p
              role="status"
              className="border border-marigold/50 bg-cotton-100 p-3 text-[0.875rem] text-ink"
            >
              If your UPI app did not open, copy the UPI ID above and pay{" "}
              <strong className="tabular-nums">{amountFormatted}</strong> with
              order number <strong>{orderNumber}</strong> in the note. Your
              order stays <strong>awaiting payment</strong> until verified.
            </p>
          )}
        </div>
      ) : (
        /* DESKTOP / LAPTOP ONLY: Scannable local QR code. No mobile app picker. */
        <div
          className="flex flex-col gap-6 sm:flex-row sm:items-center"
          data-payment-mode="desktop-qr"
        >
          {qrDataUrl && (
            <div className="shrink-0 border border-cotton-200 bg-cotton-100 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`UPI QR code to pay ${amountFormatted} for order ${orderNumber}`}
                width={260}
                height={260}
                className="block h-[240px] w-[240px] rounded-[2px] md:h-[260px] md:w-[260px]"
              />
            </div>
          )}

          <div className="space-y-3">
            <p className="font-bold text-ink">
              Scan this QR code with any UPI app on your phone
            </p>
            <p className="text-[0.875rem] text-ink-soft">
              Open Google Pay, PhonePe, Paytm, BHIM, or another UPI app on your
              phone and scan the code to pay the exact order total.
            </p>
            <div className="space-y-1 text-[0.9375rem]">
              <p>
                Amount:{" "}
                <strong className="tabular-nums text-ink">
                  {amountFormatted}
                </strong>
              </p>
              <p>
                UPI ID:{" "}
                <strong className="tabular-nums text-ink">{upiId}</strong>
              </p>
              <p className="text-[0.875rem] text-ink-soft">
                Reference: <strong className="text-ink">{orderNumber}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={copyUpiId}
              className="inline-flex min-h-[44px] items-center rounded-[4px] border border-cotton-200 bg-cotton-100 px-4 text-[0.875rem] font-bold text-ink hover:bg-cotton-200"
            >
              {copiedUpi ? "UPI ID copied" : "Copy UPI ID"}
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSaveUtr}
        className="space-y-3 border-t border-cotton-200 pt-4"
      >
        <TextField
          id="upi-utr"
          label="UTR / UPI transaction reference number (after paying)"
          placeholder="Example: 435612345678"
          helperText="Submitting a UTR helps the owner verify your payment. Status stays awaiting verification until confirmed."
          value={utr}
          onChange={(e) => setUtr(e.target.value)}
        />
        {error && (
          <p role="alert" className="text-[0.875rem] text-madder">
            {error}
          </p>
        )}
        {savedRef && (
          <p role="status" className="text-[0.875rem] font-bold text-ink">
            Reference <span className="tabular-nums">{savedRef}</span> saved —
            still awaiting owner verification.
          </p>
        )}
        <Button type="submit" variant="secondary" isLoading={saving}>
          Submit UTR reference
        </Button>
      </form>
    </div>
  );
}
