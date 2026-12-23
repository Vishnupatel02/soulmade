import crypto from "node:crypto";
import { getEnv } from "@/lib/env";
import { timingSafeEqualHex } from "@/lib/security";

export interface RazorpayConfigStatus {
  configured: boolean;
  keyId: string | null;
  webhookConfigured: boolean;
}

export function getRazorpayStatus(): RazorpayConfigStatus {
  const env = getEnv();
  const configured = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
  return {
    configured,
    keyId: configured ? (env.RAZORPAY_KEY_ID ?? null) : null,
    webhookConfigured: Boolean(env.RAZORPAY_WEBHOOK_SECRET),
  };
}

export interface CreateRazorpayOrderResult {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

/**
 * Creates a Razorpay order server-side via the official REST API.
 * Never trusts client-supplied amounts. Always pass integer paise from server totals.
 */
export async function createRazorpayOrder(params: {
  amountPaise: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<CreateRazorpayOrderResult> {
  const env = getEnv();
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw new Error(
      "Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable online payments."
    );
  }
  if (!Number.isInteger(params.amountPaise) || params.amountPaise < 100) {
    throw new Error("Razorpay order amount must be an integer >= 100 paise (INR 1).");
  }

  const auth = Buffer.from(
    `${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`
  ).toString("base64");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: params.amountPaise,
        currency: "INR",
        receipt: params.receipt.slice(0, 40),
        notes: params.notes ?? {},
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Razorpay order creation failed with status ${response.status}.`);
    }

    const data = (await response.json()) as CreateRazorpayOrderResult;
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Verifies Razorpay Checkout return signature using HMAC-SHA256 in constant time.
 */
export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  secret?: string;
}): boolean {
  const secret = params.secret ?? getEnv().RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const payload = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return timingSafeEqualHex(expected, params.razorpaySignature);
}

/**
 * Verifies Razorpay webhook signature over the raw request body in constant time.
 */
export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string,
  secret?: string
): boolean {
  const webhookSecret = secret ?? getEnv().RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !signature) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  return timingSafeEqualHex(expected, signature);
}
