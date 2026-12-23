import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { orders, orderStatusHistory, payments } from "@/db/schema";
import { verifyRazorpayPaymentSignature } from "@/lib/payments/razorpay";
import { hasDatabaseUrl } from "@/lib/env";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Missing payment fields" }, { status: 400 });
  }

  const valid = verifyRazorpayPaymentSignature({
    razorpayOrderId: parsed.data.razorpay_order_id,
    razorpayPaymentId: parsed.data.razorpay_payment_id,
    razorpaySignature: parsed.data.razorpay_signature,
  });

  if (!valid) {
    return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
  }

  if (!hasDatabaseUrl()) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const db = getDb();
  const [paymentRow] = await db
    .select()
    .from(payments)
    .where(eq(payments.providerOrderId, parsed.data.razorpay_order_id))
    .limit(1);

  if (!paymentRow) {
    return NextResponse.json({ error: "Payment record not found" }, { status: 404 });
  }

  await db
    .update(payments)
    .set({
      providerPaymentId: parsed.data.razorpay_payment_id,
      providerSignatureVerified: true,
      status: "authorized",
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
      note: "Payment signature verified server-side.",
      changedBy: "razorpay_verify",
    });
  }

  return NextResponse.json({ verified: true, orderNumber: order?.orderNumber ?? null });
}
