"use server";

import { headers } from "next/headers";
import { getDb } from "@/db/client";
import { productEnquiries } from "@/db/schema";
import { contactEnquirySchema, productEnquirySchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { generateReference } from "@/lib/security";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { enqueueNotification } from "@/lib/notifications";
import { getEnv, hasDatabaseUrl } from "@/lib/env";

export async function submitProductEnquiryAction(
  rawInput: unknown
): Promise<{ ok: true; reference: string } | { ok: false; error: string }> {
  const parsed = productEnquirySchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the enquiry form.",
    };
  }

  // Honeypot spam check
  if (parsed.data.website && parsed.data.website.length > 0) {
    return { ok: true, reference: generateReference("EN") };
  }

  if (!hasDatabaseUrl()) {
    return {
      ok: false,
      error: "Database is not configured yet. Please set DATABASE_URL in .env.local to save enquiries.",
    };
  }

  const hdrs = await headers();
  const ip = getClientIpFromHeaders(hdrs);
  const limit = checkRateLimit(`enquiry:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error: "Too many enquiries sent recently. Please try again later.",
    };
  }

  try {
    const db = getDb();
    const reference = generateReference("EN");
    await db.insert(productEnquiries).values({
      reference,
      productId: parsed.data.productId ?? null,
      productName: parsed.data.productName,
      customerName: parsed.data.customerName,
      contactPhone: parsed.data.contactPhone,
      contactEmail: parsed.data.contactEmail,
      topic: parsed.data.topic,
      message: parsed.data.message,
      status: "new",
    });

    const settings = await getPublicSiteSettings();
    const env = getEnv();
    await enqueueNotification({
      type: "custom_request_owner",
      toEmail: settings.contactEmail ?? env.ORDER_NOTIFICATION_EMAIL,
      subject: `Product enquiry ${reference}: ${parsed.data.productName}`,
      text: `${parsed.data.customerName} (${parsed.data.contactPhone}) asked about "${parsed.data.productName}" [${parsed.data.topic}]: ${parsed.data.message}`,
      payload: { reference, productName: parsed.data.productName },
    });

    return { ok: true, reference };
  } catch {
    return {
      ok: false,
      error: "Could not submit enquiry right now. Please try again.",
    };
  }
}

export async function submitContactEnquiryAction(
  rawInput: unknown
): Promise<{ ok: true; reference: string } | { ok: false; error: string }> {
  const parsed = contactEnquirySchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your message.",
    };
  }
  return submitProductEnquiryAction({
    productId: null,
    productName: "General enquiry",
    customerName: parsed.data.customerName,
    contactPhone: parsed.data.contactPhone,
    contactEmail: parsed.data.contactEmail ?? undefined,
    topic: "general",
    message: parsed.data.message,
    website: parsed.data.website,
  });
}
