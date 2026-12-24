import { and, asc, eq, sql } from "drizzle-orm";
import { getEnv } from "@/lib/env";
import { getDb } from "@/db/client";
import { notificationOutbox } from "@/db/schema";
import { formatPaise } from "@/lib/money";

export type NotificationType =
  | "order_received_owner"
  | "order_received_customer"
  | "order_status_customer"
  | "custom_request_owner";

export interface OrderNotificationData {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  items: Array<{
    productName: string;
    selectedOptions?: string | null;
    quantity: number;
    unitPricePaise: number;
    lineTotalPaise: number;
  }>;
  totalPaise: number;
  paymentMethod: "upi_manual" | "cod";
  paymentStatus: string;
  orderStatus?: string;
  orderDate?: Date | string;
  orderNote: string | null;
}

export function isEmailConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);
}

export function isWhatsAppCloudConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.WHATSAPP_ACCESS_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID);
}

export function formatOwnerOrderEmail(data: OrderNotificationData): {
  subject: string;
  text: string;
} {
  const paymentLabel =
    data.paymentMethod === "cod"
      ? "Cash on Delivery (COD) — Unpaid"
      : `UPI — Awaiting owner verification (${data.paymentStatus})`;

  const addrParts = [
    data.shippingAddress.line1,
    data.shippingAddress.line2,
    `${data.shippingAddress.city}, ${data.shippingAddress.state} ${data.shippingAddress.pincode}`,
    data.shippingAddress.country,
  ].filter(Boolean);

  const itemsText = data.items
    .map((i) => {
      const varietyPart = i.selectedOptions ? ` (${i.selectedOptions})` : "";
      return `- ${i.productName}${varietyPart} | Qty: ${i.quantity} | Unit: ${formatPaise(i.unitPricePaise)} | Line: ${formatPaise(i.lineTotalPaise)}`;
    })
    .join("\n");

  const orderDateText = data.orderDate
    ? new Date(data.orderDate).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null;

  return {
    subject: `New order ${data.orderNumber} (${data.paymentMethod === "cod" ? "COD" : "UPI awaiting verification"})`,
    text: [
      `Order number: ${data.orderNumber}`,
      orderDateText ? `Order date & time (IST): ${orderDateText}` : "",
      data.orderStatus ? `Order status: ${data.orderStatus}` : "",
      `Payment method: ${paymentLabel}`,
      `Payment status: ${data.paymentStatus}`,
      "",
      `Customer: ${data.customerName}`,
      `Phone: ${data.customerPhone}`,
      `Email: ${data.customerEmail ?? "Not provided"}`,
      "",
      "Delivery address:",
      addrParts.join("\n"),
      "",
      "Ordered products:",
      itemsText,
      "",
      `Total amount: ${formatPaise(data.totalPaise)}`,
      data.orderNote ? `Customer note: ${data.orderNote}` : "",
    ]
      .filter((line) => line !== "")
      .join("\n"),
  };
}

export function formatOwnerOrderWhatsAppText(
  data: OrderNotificationData
): string {
  const paymentLabel =
    data.paymentMethod === "cod"
      ? "COD (Unpaid)"
      : "UPI (Awaiting verification)";
  const itemsLine = data.items
    .map((i) => `${i.productName} x${i.quantity}`)
    .join(", ");

  return [
    `New order: ${data.orderNumber}`,
    `Customer: ${data.customerName} (${data.customerPhone})`,
    `Items: ${itemsLine}`,
    `Total: ${formatPaise(data.totalPaise)}`,
    `Payment: ${paymentLabel}`,
  ].join("\n");
}

/**
 * Sends a transactional email via Resend REST API if configured.
 */
export async function sendEmailIfConfigured(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const env = getEnv();
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    return {
      sent: false,
      reason: "Missing RESEND_API_KEY or EMAIL_FROM",
    };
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
 * Sends an owner notification through the official WhatsApp Business Cloud API.
 * Never uses WhatsApp Web automation or claims sent when unconfigured.
 */
export async function sendWhatsAppOrderAlertIfConfigured(params: {
  toPhone: string | null | undefined;
  data: OrderNotificationData;
}): Promise<{ sent: boolean; reason?: string }> {
  const env = getEnv();
  if (!env.WHATSAPP_ACCESS_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    return {
      sent: false,
      reason: "Missing WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID",
    };
  }

  const rawTo = params.toPhone ?? env.WHATSAPP_OWNER_TO;
  const digits = (rawTo ?? "").replace(/\D/g, "");
  if (digits.length < 10) {
    return { sent: false, reason: "Missing valid owner WhatsApp number" };
  }
  const to = digits.length === 10 ? `91${digits}` : digits;

  const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(
    env.WHATSAPP_PHONE_NUMBER_ID
  )}/messages`;

  const body = env.WHATSAPP_TEMPLATE_NAME
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: env.WHATSAPP_TEMPLATE_NAME,
          language: { code: env.WHATSAPP_TEMPLATE_LANG },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: params.data.orderNumber },
                { type: "text", text: params.data.customerName },
                { type: "text", text: formatPaise(params.data.totalPaise) },
                {
                  type: "text",
                  text:
                    params.data.paymentMethod === "cod"
                      ? "COD (Unpaid)"
                      : "UPI (Awaiting verification)",
                },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: formatOwnerOrderWhatsAppText(params.data) },
      };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      return {
        sent: false,
        reason: `WhatsApp Cloud API returned ${res.status}`,
      };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "WhatsApp API error",
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Queues a notification into notification_outbox with duplicate prevention
 * (by type + orderNumber when present) and attempts immediate delivery.
 */
export async function enqueueNotification(params: {
  type: NotificationType;
  toEmail: string | null | undefined;
  subject: string;
  text: string;
  payload: Record<string, unknown>;
  dedupeOrderNumber?: string;
}): Promise<void> {
  if (!params.toEmail) return;
  try {
    const db = getDb();

    if (params.dedupeOrderNumber) {
      const existing = await db
        .select({ id: notificationOutbox.id })
        .from(notificationOutbox)
        .where(
          and(
            eq(notificationOutbox.type, params.type),
            sql`${notificationOutbox.payload}->>'orderNumber' = ${params.dedupeOrderNumber}`
          )
        )
        .limit(1);
      if (existing.length > 0) return;
    }

    const delivery = await sendEmailIfConfigured({
      to: params.toEmail,
      subject: params.subject,
      text: params.text,
    });

    await db.insert(notificationOutbox).values({
      type: params.type,
      toEmail: params.toEmail,
      payload: {
        ...params.payload,
        subject: params.subject,
        text: params.text,
      },
      status: delivery.sent ? "sent" : "pending",
      attempts: 1,
      lastError: delivery.sent ? null : (delivery.reason ?? null),
      sentAt: delivery.sent ? new Date() : null,
    });
  } catch {
    // Notification failure must never block orders or enquiries.
  }
}

/**
 * Safe retry helper for pending/failed email outbox records.
 */
export async function retryPendingNotifications(limit = 10): Promise<{
  attempted: number;
  sent: number;
}> {
  const db = getDb();
  const rows = await db
    .select()
    .from(notificationOutbox)
    .where(eq(notificationOutbox.status, "pending"))
    .orderBy(asc(notificationOutbox.createdAt))
    .limit(limit);

  let sent = 0;
  for (const row of rows) {
    const payload = row.payload as Record<string, unknown>;
    const subject = typeof payload.subject === "string" ? payload.subject : row.type;
    const text = typeof payload.text === "string" ? payload.text : "";
    const result = await sendEmailIfConfigured({
      to: row.toEmail,
      subject,
      text,
    });
    if (result.sent) sent += 1;
    await db
      .update(notificationOutbox)
      .set({
        status: result.sent ? "sent" : "failed",
        attempts: row.attempts + 1,
        lastError: result.sent ? null : (result.reason ?? null),
        sentAt: result.sent ? new Date() : null,
      })
      .where(eq(notificationOutbox.id, row.id));
  }

  return { attempted: rows.length, sent };
}
