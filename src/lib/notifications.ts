import { getEnv } from "@/lib/env";
import { getDb } from "@/db/client";
import { notificationOutbox } from "@/db/schema";

export type NotificationType =
  | "order_received_owner"
  | "order_received_customer"
  | "order_status_customer"
  | "custom_request_owner";

export function isEmailConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);
}

/**
 * Sends a transactional email via Resend REST API if configured.
 * Returns { sent: false, reason } cleanly when credentials are missing.
 */
export async function sendEmailIfConfigured(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const env = getEnv();
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    return { sent: false, reason: "Email provider not configured" };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [params.to],
        subject: params.subject,
        text: params.text,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      return { sent: false, reason: `Resend API returned ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Unknown email error",
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Queues a notification into notification_outbox and attempts immediate delivery
 * when email credentials are configured. Never throws on missing email config.
 */
export async function enqueueNotification(params: {
  type: NotificationType;
  toEmail: string | null | undefined;
  subject: string;
  text: string;
  payload: Record<string, unknown>;
}): Promise<void> {
  if (!params.toEmail) return;
  try {
    const db = getDb();
    const delivery = await sendEmailIfConfigured({
      to: params.toEmail,
      subject: params.subject,
      text: params.text,
    });
    await db.insert(notificationOutbox).values({
      type: params.type,
      toEmail: params.toEmail,
      payload: { ...params.payload, subject: params.subject },
      status: delivery.sent ? "sent" : "pending",
      attempts: delivery.sent ? 1 : 0,
      lastError: delivery.sent ? null : (delivery.reason ?? null),
      sentAt: delivery.sent ? new Date() : null,
    });
  } catch {
    // Notification failure must never block orders or enquiries.
  }
}
