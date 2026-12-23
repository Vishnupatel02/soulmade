/**
 * UPI payment intent helpers (zero external payment gateway required).
 * SECURITY: Opening a UPI app NEVER proves payment. Orders must remain
 * awaiting confirmation until verified by the owner in /admin/orders.
 */

export type UpiAppId = "gpay" | "phonepe" | "paytm" | "bhim" | "any";

export interface UpiAppOption {
  id: UpiAppId;
  label: string;
}

export const UPI_APP_OPTIONS: UpiAppOption[] = [
  { id: "gpay", label: "Google Pay" },
  { id: "phonepe", label: "PhonePe" },
  { id: "paytm", label: "Paytm" },
  { id: "bhim", label: "BHIM" },
  { id: "any", label: "Any UPI app" },
];

export function isValidUpiId(upiId: string | null | undefined): boolean {
  if (!upiId) return false;
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(upiId.trim());
}

/**
 * Validates a customer-submitted UTR / UPI reference number (6 to 35 alphanumeric chars).
 */
export function isValidUpiReference(ref: string): boolean {
  return /^[a-zA-Z0-9-]{6,35}$/.test(ref.trim());
}

/**
 * Builds a standard UPI payment intent URI using exact server-side integer paise.
 */
export function buildUpiPaymentUri(params: {
  upiId: string;
  payeeName: string;
  amountPaise: number;
  orderNumber: string;
  app?: UpiAppId;
}): string | null {
  if (!isValidUpiId(params.upiId)) return null;
  if (!Number.isInteger(params.amountPaise) || params.amountPaise <= 0) {
    return null;
  }

  const amount = (params.amountPaise / 100).toFixed(2);
  const query = new URLSearchParams({
    pa: params.upiId.trim(),
    pn: params.payeeName.trim() || "soulmate handcrafted gifts",
    tr: params.orderNumber.trim(),
    tn: `Order ${params.orderNumber.trim()}`,
    am: amount,
    cu: "INR",
  });

  // Android / mobile deep-link schemes where supported, fallback to standard upi://pay
  if (params.app === "phonepe") return `phonepe://pay?${query.toString()}`;
  if (params.app === "paytm") return `paytmmp://pay?${query.toString()}`;
  if (params.app === "gpay") return `tez://upi/pay?${query.toString()}`;
  return `upi://pay?${query.toString()}`;
}
