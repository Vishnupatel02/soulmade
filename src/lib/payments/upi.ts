/**
 * UPI payment intent helpers (zero external payment gateway required).
 * Uses the standard `upi://pay` URI so Android opens the installed UPI app chooser
 * (Google Pay, PhonePe, Paytm, BHIM, etc.) reliably without brittle app-specific schemes.
 *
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
 * Builds a standard RFC-compliant UPI payment intent URI (`upi://pay?...`)
 * using exact server-calculated integer paise in INR.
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
  const upiId = params.upiId.trim();
  const payeeName = params.payeeName.trim() || "soulmade handcrafted gifts";
  const orderRef = params.orderNumber.trim();
  const note = `Order ${orderRef}`;

  // Use RFC 3986 percent-encoding (%20 for spaces, NOT + from URLSearchParams)
  // because PhonePe, Google Pay, and BHIM reject or misparse + in pn/tn parameters.
  const query = [
    `pa=${encodeURIComponent(upiId)}`,
    `pn=${encodeURIComponent(payeeName)}`,
    `tr=${encodeURIComponent(orderRef)}`,
    `tn=${encodeURIComponent(note)}`,
    `am=${encodeURIComponent(amount)}`,
    `cu=INR`,
  ].join("&");

  return `upi://pay?${query}`;
}
