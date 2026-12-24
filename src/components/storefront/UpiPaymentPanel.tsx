"use client";

import { useEffect, useState } from "react";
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
  paymentStatus,
}: {
  orderNumber: string;
  amountFormatted: string;
  upiId: string | null;
  upiUri: string | null;
  qrDataUrl: string | null;
  initialIsMobile: boolean;
  initialUpiApp: UpiAppId;
  paymentStatus: string;
}) {
  const [isMobile, setIsMobile] = useState(initialIsMobile);
  const [selectedApp, setSelectedApp] = useState<UpiAppId>(initialUpiApp);
  const [copiedUpi, setCopiedUpi] = useState(false);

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
      <div className="bg-cotton-50 p-4 text-[0.9375rem] font-bold text-pistachio">
        Payment verified.
      </div>
    );
  }

  const selectedAppLabel =
    UPI_APP_OPTIONS.find((a) => a.id === selectedApp)?.label ?? "UPI app";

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
    <div className="space-y-4 bg-cotton-50 p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-[1.2rem] font-semibold text-ink">
          Pay via UPI
        </h2>
        <span className="text-[0.8125rem] font-bold text-ink-soft">
          Payment pending
        </span>
      </div>

      {!upiUri || !upiId ? (
        <p className="text-[0.875rem] text-madder">
          Merchant UPI details are not configured yet.
        </p>
      ) : isMobile ? (
        /* MOBILE ONLY: UPI app selection + Pay Now deep link. NEVER renders QR code. */
        <div className="space-y-4" data-payment-mode="mobile-upi">
          <div className="flex flex-wrap gap-2">
            {UPI_APP_OPTIONS.map((app) => (
              <label
                key={app.id}
                className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[2px] border px-3 text-[0.875rem] ${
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

          <a
            href={upiUri}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[4px] bg-indigo-vat px-6 text-[0.9375rem] font-bold text-cotton-50 hover:bg-indigo-vat-hover sm:w-auto"
          >
            Pay Now with {selectedAppLabel} ({amountFormatted})
          </a>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-[0.8125rem] text-ink-soft">
            <span>UPI app didn&apos;t open?</span>
            <button
              type="button"
              onClick={copyUpiId}
              className="font-bold text-indigo-vat underline underline-offset-4"
            >
              {copiedUpi ? "UPI ID copied" : "Copy UPI ID"}
            </button>
          </div>
        </div>
      ) : (
        /* DESKTOP / LAPTOP ONLY: Scannable local QR code. No mobile app picker. */
        <div
          className="flex flex-col gap-5 sm:flex-row sm:items-center"
          data-payment-mode="desktop-qr"
        >
          {qrDataUrl && (
            <div className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`UPI QR code to pay ${amountFormatted} for order ${orderNumber}`}
                width={240}
                height={240}
                className="block h-[240px] w-[240px] rounded-[2px]"
              />
            </div>
          )}

          <div className="space-y-2 text-[0.9375rem]">
            <p className="font-sans text-[1.5rem] font-bold tabular-nums text-ink">
              {amountFormatted}
            </p>
            <p className="text-[0.875rem] text-ink-soft">
              Scan to pay · Ref: <strong className="text-ink">{orderNumber}</strong>
            </p>
            <p className="tabular-nums text-[0.875rem] text-ink-soft">
              UPI ID: <strong className="text-ink">{upiId}</strong>
            </p>
            <button
              type="button"
              onClick={copyUpiId}
              className="inline-flex min-h-[40px] items-center rounded-[4px] border border-cotton-200 bg-cotton-100 px-3.5 text-[0.8125rem] font-bold text-ink hover:bg-cotton-200"
            >
              {copiedUpi ? "Copied" : "Copy UPI ID"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
