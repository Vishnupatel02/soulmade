"use server";

import { headers } from "next/headers";
import { and, asc, eq, gte, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  customers,
  orderItems,
  orders,
  orderStatusHistory,
  payments,
  products,
} from "@/db/schema";
import { checkoutSchema, normalisePhone, orderTrackingSchema } from "@/lib/validation";
import { calculateLineTotalPaise } from "@/lib/money";
import { generateReference } from "@/lib/security";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { clearCartAfterOrder, getCart } from "@/modules/cart/server";
import { createRazorpayOrder, getRazorpayStatus } from "@/lib/payments/razorpay";
import { enqueueNotification } from "@/lib/notifications";
import { getEnv } from "@/lib/env";

export interface CheckoutResult {
  ok: true;
  orderNumber: string;
  totalPaise: number;
  paymentMethod: "upi_manual" | "razorpay" | "cod";
  razorpayOrderId: string | null;
  razorpayKeyId: string | null;
}

export async function placeOrderAction(
  rawInput: unknown
): Promise<CheckoutResult | { ok: false; error: string }> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      error: "Orders require a configured PostgreSQL database (DATABASE_URL).",
    };
  }

  const hdrs = await headers();
  const ip = getClientIpFromHeaders(hdrs);
  const limit = checkRateLimit(`checkout:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error: `Too many checkout attempts. Please wait ${limit.retryAfterSeconds} seconds.`,
    };
  }

  const parsed = checkoutSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your checkout details.",
    };
  }
  const input = parsed.data;

  const settings = await getPublicSiteSettings();
  const razorpayStatus = getRazorpayStatus();

  if (input.paymentMethod === "cod" && !settings.codEnabled) {
    return { ok: false, error: "Cash on delivery is currently disabled." };
  }
  if (input.paymentMethod === "razorpay" && !razorpayStatus.configured) {
    return {
      ok: false,
      error:
        "Online payment is not enabled yet because merchant credentials are pending. Please choose manual UPI confirmation.",
    };
  }
  if (input.deliveryMethod === "local_pickup" && !settings.localPickupEnabled) {
    return { ok: false, error: "Local pickup is currently disabled." };
  }

  const cart = await getCart();
  if (cart.items.length === 0) {
    return { ok: false, error: "Your cart is empty." };
  }

  try {
    const db = getDb();
    let subtotalPaise = 0;

    // Re-verify live prices and stock from database before creating the order
    const verifiedLines: Array<{
      productId: string;
      productName: string;
      productSlug: string;
      unitPricePaise: number;
      quantity: number;
      lineTotalPaise: number;
      availability: "in_stock" | "made_to_order" | "sold_out";
      selectedOptions: typeof cart.items[number]["selectedOptions"];
    }> = [];

    for (const item of cart.items) {
      const [prod] = await db
        .select()
        .from(products)
        .where(
          and(
            eq(products.id, item.productId),
            eq(products.status, "published"),
            isNull(products.archivedAt)
          )
        )
        .limit(1);

      if (!prod || prod.availability === "sold_out") {
        return {
          ok: false,
          error: `"${item.productName}" is no longer available.`,
        };
      }
      if (prod.availability === "in_stock" && prod.stockQuantity < item.quantity) {
        return {
          ok: false,
          error: `Only ${prod.stockQuantity} of "${prod.name}" left in stock.`,
        };
      }

      const delta = item.selectedOptions.reduce(
        (sum, opt) => sum + (Number.isInteger(opt.priceDeltaPaise) ? opt.priceDeltaPaise : 0),
        0
      );
      const unitPricePaise = Math.max(0, prod.pricePaise + delta);
      const lineTotalPaise = calculateLineTotalPaise(unitPricePaise, item.quantity);
      subtotalPaise += lineTotalPaise;

      verifiedLines.push({
        productId: prod.id,
        productName: prod.name,
        productSlug: prod.slug,
        unitPricePaise,
        quantity: item.quantity,
        lineTotalPaise,
        availability: prod.availability,
        selectedOptions: item.selectedOptions,
      });
    }

    const freeThreshold = settings.freeShippingThresholdPaise;
    const shippingPaise =
      input.deliveryMethod === "local_pickup"
        ? 0
        : freeThreshold !== null && subtotalPaise >= freeThreshold
          ? 0
          : settings.shippingFlatPaise;
    const totalPaise = subtotalPaise + shippingPaise;
    const orderNumber = generateReference("HM");
    const initialStatus =
      input.paymentMethod === "cod" ? "cod_pending" : "pending_payment";

    // Upsert returning customer by normalised phone
    const existingCustomers = await db
      .select()
      .from(customers)
      .where(eq(customers.phone, input.contactPhone))
      .limit(1);

    let customerId: string;
    const shippingAddress = {
      line1: input.line1,
      line2: input.line2,
      city: input.city,
      state: input.state,
      pincode: input.pincode,
      country: input.country,
    };

    if (existingCustomers[0]) {
      customerId = existingCustomers[0].id;
      await db
        .update(customers)
        .set({
          name: input.contactName,
          email: input.contactEmail ?? existingCustomers[0].email,
          defaultAddress: shippingAddress,
          updatedAt: new Date(),
        })
        .where(eq(customers.id, customerId));
    } else {
      const [created] = await db
        .insert(customers)
        .values({
          name: input.contactName,
          phone: input.contactPhone,
          email: input.contactEmail,
          defaultAddress: shippingAddress,
        })
        .returning({ id: customers.id });
      customerId = created.id;
    }

    // Decrement stock conditionally for in_stock products to prevent overselling
    for (const line of verifiedLines) {
      if (line.availability === "in_stock") {
        const updatedRows = await db
          .update(products)
          .set({
            stockQuantity: sql`${products.stockQuantity} - ${line.quantity}`,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(products.id, line.productId),
              gte(products.stockQuantity, line.quantity)
            )
          )
          .returning({ id: products.id, stockQuantity: products.stockQuantity });

        if (updatedRows.length === 0) {
          return {
            ok: false,
            error: `Insufficient stock for "${line.productName}". Please update your cart.`,
          };
        }
        if (updatedRows[0].stockQuantity === 0) {
          await db
            .update(products)
            .set({ availability: "sold_out", updatedAt: new Date() })
            .where(eq(products.id, line.productId));
        }
      }
    }

    const [createdOrder] = await db
      .insert(orders)
      .values({
        orderNumber,
        customerId,
        contactName: input.contactName,
        contactPhone: input.contactPhone,
        contactEmail: input.contactEmail,
        shippingAddress,
        orderNote: input.orderNote,
        status: initialStatus,
        paymentMethod: input.paymentMethod,
        paymentStatus: "unpaid",
        subtotalPaise,
        shippingPaise,
        discountPaise: 0,
        totalPaise,
        currency: "INR",
        deliveryMethod: input.deliveryMethod,
      })
      .returning();

    for (const line of verifiedLines) {
      await db.insert(orderItems).values({
        orderId: createdOrder.id,
        productId: line.productId,
        productName: line.productName,
        productSlug: line.productSlug,
        unitPricePaise: line.unitPricePaise,
        quantity: line.quantity,
        lineTotalPaise: line.lineTotalPaise,
        customisation: line.selectedOptions,
      });
    }

    await db.insert(orderStatusHistory).values({
      orderId: createdOrder.id,
      fromStatus: null,
      toStatus: initialStatus,
      note:
        input.paymentMethod === "upi_manual"
          ? "Order placed awaiting manual UPI payment confirmation."
          : input.paymentMethod === "cod"
            ? "Cash on delivery order placed."
            : "Order placed awaiting Razorpay checkout.",
      changedBy: "system",
    });

    let razorpayOrderId: string | null = null;
    if (input.paymentMethod === "razorpay" && razorpayStatus.configured) {
      const rpOrder = await createRazorpayOrder({
        amountPaise: totalPaise,
        receipt: orderNumber,
        notes: { orderId: createdOrder.id, orderNumber },
      });
      razorpayOrderId = rpOrder.id;
      await db.insert(payments).values({
        orderId: createdOrder.id,
        provider: "razorpay",
        providerOrderId: rpOrder.id,
        amountPaise: totalPaise,
        currency: "INR",
        status: "created",
      });
    }

    await clearCartAfterOrder();

    const env = getEnv();
    await enqueueNotification({
      type: "order_received_owner",
      toEmail: settings.contactEmail ?? env.ORDER_NOTIFICATION_EMAIL,
      subject: `New order ${orderNumber}`,
      text: `New order ${orderNumber} placed by ${input.contactName} (${input.contactPhone}). Total: INR ${(totalPaise / 100).toFixed(2)}.`,
      payload: { orderNumber, totalPaise },
    });
    if (input.contactEmail) {
      await enqueueNotification({
        type: "order_received_customer",
        toEmail: input.contactEmail,
        subject: `Order received: ${orderNumber}`,
        text: `Thank you for your order ${orderNumber}. Total: INR ${(totalPaise / 100).toFixed(2)}. Current status: ${initialStatus}.`,
        payload: { orderNumber, totalPaise },
      });
    }

    return {
      ok: true,
      orderNumber,
      totalPaise,
      paymentMethod: input.paymentMethod,
      razorpayOrderId,
      razorpayKeyId: razorpayStatus.keyId,
    };
  } catch {
    return { ok: false, error: "Could not place order. Please try again." };
  }
}

export async function lookupOrderForTrackingAction(rawInput: unknown): Promise<
  | {
      ok: true;
      order: {
        orderNumber: string;
        status: string;
        paymentStatus: string;
        totalPaise: number;
        placedAt: string;
        trackingNumber: string | null;
        trackingUrl: string | null;
        items: Array<{ productName: string; quantity: number; lineTotalPaise: number }>;
        history: Array<{ toStatus: string; note: string | null; createdAt: string }>;
      };
    }
  | { ok: false; error: string }
> {
  if (!process.env.DATABASE_URL) {
    return {
      ok: false,
      error: "Order tracking requires a configured PostgreSQL database (DATABASE_URL).",
    };
  }

  const hdrs = await headers();
  const ip = getClientIpFromHeaders(hdrs);
  const limit = checkRateLimit(`track:${ip}`, 20, 10 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error: `Too many lookup attempts. Please wait ${limit.retryAfterSeconds} seconds.`,
    };
  }

  const parsed = orderTrackingSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your order number and contact.",
    };
  }

  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, parsed.data.orderNumber.toUpperCase()))
    .limit(1);

  if (!order) {
    return { ok: false, error: "No matching order found." };
  }

  const contactInput = parsed.data.contact.trim().toLowerCase();
  const phoneInput = normalisePhone(parsed.data.contact);
  const phoneMatch =
    phoneInput.replace(/\D/g, "").length >= 10 &&
    order.contactPhone.endsWith(phoneInput.replace(/\D/g, "").slice(-10));
  const emailMatch =
    Boolean(order.contactEmail) &&
    order.contactEmail!.toLowerCase() === contactInput;

  if (!phoneMatch && !emailMatch) {
    return { ok: false, error: "No matching order found." };
  }

  const items = await db
    .select({
      productName: orderItems.productName,
      quantity: orderItems.quantity,
      lineTotalPaise: orderItems.lineTotalPaise,
    })
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  const history = await db
    .select({
      toStatus: orderStatusHistory.toStatus,
      note: orderStatusHistory.note,
      createdAt: orderStatusHistory.createdAt,
    })
    .from(orderStatusHistory)
    .where(eq(orderStatusHistory.orderId, order.id))
    .orderBy(asc(orderStatusHistory.createdAt));

  return {
    ok: true,
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      totalPaise: order.totalPaise,
      placedAt: order.placedAt.toISOString(),
      trackingNumber: order.trackingNumber,
      trackingUrl: order.trackingUrl,
      items,
      history: history.map((h) => ({
        toStatus: h.toStatus,
        note: h.note,
        createdAt: h.createdAt.toISOString(),
      })),
    },
  };
}
