import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { orders, orderStatusHistory, payments } from "@/db/schema";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay";
import { hasDatabaseUrl } from "@/lib/env";

export async function POST(req: NextRequest) {
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  const rawBody = await req.text();

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (!hasDatabaseUrl()) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  let event: {
    event?: string;
    account_id?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          status?: string;
        };
      };
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const paymentEntity = event.payload?.payment?.entity;
  const eventId =
    req.headers.get("x-razorpay-event-id") ??
    (paymentEntity?.id && event.event
      ? `${event.event}:${paymentEntity.id}`
      : null);

  if (!paymentEntity?.order_id || !eventId) {
    return NextResponse.json({ received: true });
  }

  const db = getDb();

  // Idempotency check
  const existingEvent = await db
    .select({ id: payments.id })
    .from(payments)
    .where(eq(payments.rawEventId, eventId))
    .limit(1);

  if (existingEvent.length > 0) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  const [paymentRow] = await db
    .select()
    .from(payments)
    .where(eq(payments.providerOrderId, paymentEntity.order_id))
    .limit(1);

  if (!paymentRow) {
    return NextResponse.json({ received: true });
  }

  if (event.event === "payment.captured") {
    await db
      .update(payments)
      .set({
        providerPaymentId: paymentEntity.id ?? paymentRow.providerPaymentId,
        providerSignatureVerified: true,
        status: "captured",
        rawEventId: eventId,
        updatedAt: new Date(),
      })
      .where(eq(payments.id, paymentRow.id));

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, paymentRow.orderId))
      .limit(1);

    if (order && order.paymentStatus !== "paid") {
      await db
        .update(orders)
        .set({
          status: "paid",
          paymentStatus: "paid",
          updatedAt: new Date(),
        })
        .where(eq(orders.id, order.id));

      await db.insert(orderStatusHistory).values({
        orderId: order.id,
        fromStatus: order.status,
        toStatus: "paid",
        note: `Razorpay payment captured (${paymentEntity.id ?? "verified"}).`,
        changedBy: "razorpay_webhook",
      });
    }
  } else if (event.event === "payment.failed") {
    await db
      .update(payments)
      .set({
        providerPaymentId: paymentEntity.id ?? paymentRow.providerPaymentId,
        status: "failed",
        rawEventId: eventId,
        updatedAt: new Date(),
      })
      .where(eq(payments.id, paymentRow.id));
  }

  return NextResponse.json({ received: true });
}
