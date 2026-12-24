"use server";

import { headers } from "next/headers";
import { and, asc, eq, gte, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  customers,
  orderItems,
  orders,
  orderStatusHistory,
  paymentAttempts,
  products,
} from "@/db/schema";
import {
  checkoutSchema,
  normalisePhone,
  orderTrackingSchema,
} from "@/lib/validation";
import { isValidUpiReference } from "@/lib/payments/upi";
import { calculateLineTotalPaise } from "@/lib/money";
import { generateReference } from "@/lib/security";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { clearCartAfterOrder, getCart } from "@/modules/cart/server";
import {
  enqueueNotification,
  formatOwnerOrderEmail,
  sendWhatsAppOrderAlertIfConfigured,
} from "@/lib/notifications";
import { getEnv, hasDatabaseUrl } from "@/lib/env";

export interface CheckoutResult {
  ok: true;
  orderNumber: string;
  redirectPath: string;
  totalPaise: number;
  paymentMethod: "upi_manual" | "cod";
}

export async function placeOrderAction(
  rawInput: unknown
): Promise<CheckoutResult | { ok: false; error: string }> {
  if (!hasDatabaseUrl()) {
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
      if (
        prod.availability === "in_stock" &&
        prod.stockQuantity > 0 &&
        prod.stockQuantity < item.quantity
      ) {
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

    const shippingAddress = {
      line1: input.line1,
      line2: input.line2,
      city: input.city,
      state: input.state,
      pincode: input.pincode,
      country: input.country,
    };

    // UPI flow: NEVER create a confirmed order or deduct stock before owner verifies payment!
    if (input.paymentMethod === "upi_manual") {
      const attemptReference = generateReference("PAY");
      const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours
      await db.insert(paymentAttempts).values({
        attemptReference,
        status: "pending_verification",
        contactName: input.contactName,
        contactPhone: input.contactPhone,
        contactEmail: input.contactEmail,
        shippingAddress,
        orderNote: input.orderNote,
        deliveryMethod: input.deliveryMethod,
        upiApp: input.upiApp ?? "gpay",
        items: verifiedLines,
        subtotalPaise,
        shippingPaise,
        totalPaise,
        expiresAt,
      });

      await clearCartAfterOrder();

      return {
        ok: true,
        orderNumber: attemptReference,
        redirectPath: `/payment/${encodeURIComponent(attemptReference)}`,
        totalPaise,
        paymentMethod: "upi_manual",
      };
    }

    // COD flow: create confirmed order immediately as unpaid/pending
    const existingCustomers = await db
      .select()
      .from(customers)
      .where(eq(customers.phone, input.contactPhone))
      .limit(1);

    let customerId: string;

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

    // Decrement stock conditionally for tracked in_stock products (stock_quantity > 0)
    // to prevent overselling. Products marked in_stock with default stock_quantity = 0
    // (untracked inventory from the simplified product form) remain orderable without
    // pushing stock negative.
    for (const line of verifiedLines) {
      if (line.availability === "in_stock") {
        const [currentProd] = await db
          .select({ stockQuantity: products.stockQuantity })
          .from(products)
          .where(eq(products.id, line.productId))
          .limit(1);

        if (!currentProd || currentProd.stockQuantity <= 0) {
          continue;
        }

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
        upiApp: null,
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
      note: "Cash on delivery order placed (payment unpaid/pending).",
      changedBy: "system",
    });

    await clearCartAfterOrder();

    const env = getEnv();
    const ownerNotificationData = {
      orderNumber,
      customerName: input.contactName,
      customerPhone: input.contactPhone,
      customerEmail: input.contactEmail,
      shippingAddress,
      items: verifiedLines.map((l) => ({
        productName: l.productName,
        selectedOptions:
          l.selectedOptions && l.selectedOptions.length > 0
            ? l.selectedOptions.map((o) => `${o.optionName}: ${o.valueLabel}`).join(", ")
            : null,
        quantity: l.quantity,
        unitPricePaise: l.unitPricePaise,
        lineTotalPaise: l.lineTotalPaise,
      })),
      totalPaise,
      paymentMethod: input.paymentMethod,
      paymentStatus: "unpaid",
      orderStatus: initialStatus,
      orderDate: createdOrder.placedAt,
      orderNote: input.orderNote,
    };
    const ownerEmail = formatOwnerOrderEmail(ownerNotificationData);

    await Promise.all([
      enqueueNotification({
        type: "order_received_owner",
        toEmail: settings.contactEmail ?? env.ORDER_NOTIFICATION_EMAIL,
        subject: ownerEmail.subject,
        text: ownerEmail.text,
        payload: { orderNumber, totalPaise },
        dedupeOrderNumber: orderNumber,
      }),
      sendWhatsAppOrderAlertIfConfigured({
        toPhone: settings.whatsappNumber,
        data: ownerNotificationData,
      }),
      input.contactEmail
        ? enqueueNotification({
            type: "order_received_customer",
            toEmail: input.contactEmail,
            subject: `Order placed: ${orderNumber}`,
            text: `Your order ${orderNumber} has been placed (Cash on Delivery, unpaid until collected). Total: INR ${(totalPaise / 100).toFixed(2)}.`,
            payload: { orderNumber, totalPaise },
            dedupeOrderNumber: orderNumber,
          })
        : Promise.resolve(),
    ]);

    return {
      ok: true,
      orderNumber,
      redirectPath: `/order/${encodeURIComponent(orderNumber)}/confirmation`,
      totalPaise,
      paymentMethod: input.paymentMethod,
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
  if (!hasDatabaseUrl()) {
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

/**
 * Stores a customer-submitted UTR / UPI reference number for manual admin review.
 * SECURITY: NEVER marks the order as paid. Only the admin can verify and mark paid.
 */
export async function submitUpiReferenceAction(params: {
  orderNumber: string;
  upiReference: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!hasDatabaseUrl()) {
    return { ok: false, error: "Database is not configured." };
  }
  const ref = params.upiReference.trim().toUpperCase();
  if (!isValidUpiReference(ref)) {
    return {
      ok: false,
      error: "Enter a valid UTR / transaction reference (6 to 35 letters or digits).",
    };
  }

  const hdrs = await headers();
  const ip = getClientIpFromHeaders(hdrs);
  const limit = checkRateLimit(`upi_ref:${ip}`, 15, 10 * 60 * 1000);
  if (!limit.allowed) {
    return { ok: false, error: "Too many attempts. Please wait a moment." };
  }

  const db = getDb();
  const normalizedRef = params.orderNumber.toUpperCase();

  // Handle pending UPI payment attempts (PAY-...) without marking paid
  if (normalizedRef.startsWith("PAY-")) {
    const [attempt] = await db
      .select()
      .from(paymentAttempts)
      .where(eq(paymentAttempts.attemptReference, normalizedRef))
      .limit(1);

    if (!attempt || attempt.status !== "pending_verification") {
      return { ok: false, error: "Pending UPI payment attempt not found." };
    }

    await db
      .update(paymentAttempts)
      .set({ upiReference: ref, updatedAt: new Date() })
      .where(eq(paymentAttempts.id, attempt.id));

    return { ok: true };
  }

  // Legacy HM-... UPI orders
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, normalizedRef))
    .limit(1);

  if (!order || order.paymentMethod !== "upi_manual") {
    return { ok: false, error: "UPI order not found." };
  }

  await db
    .update(orders)
    .set({ upiReference: ref, updatedAt: new Date() })
    .where(eq(orders.id, order.id));

  await db.insert(orderStatusHistory).values({
    orderId: order.id,
    fromStatus: order.status,
    toStatus: order.status,
    note: `Customer submitted UPI reference / UTR: ${ref} (awaiting owner verification).`,
    changedBy: "customer",
  });

  return { ok: true };
}
