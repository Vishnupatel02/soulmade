"use server";

import { headers } from "next/headers";
import { getDb } from "@/db/client";
import { customRequests } from "@/db/schema";
import { customRequestSchema } from "@/lib/validation";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { generateReference } from "@/lib/security";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { enqueueNotification } from "@/lib/notifications";
import { getEnv, hasDatabaseUrl } from "@/lib/env";

export async function submitCustomRequestAction(
  rawInput: unknown
): Promise<{ ok: true; reference: string } | { ok: false; error: string }> {
  const parsed = customRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check the request form.",
    };
  }

  if (parsed.data.website && parsed.data.website.length > 0) {
    return { ok: true, reference: generateReference("CR") };
  }

  if (!hasDatabaseUrl()) {
    return {
      ok: false,
      error: "Database is not configured yet. Please set DATABASE_URL in .env.local to save custom requests.",
    };
  }

  const hdrs = await headers();
  const ip = getClientIpFromHeaders(hdrs);
  const limit = checkRateLimit(`custom_request:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return {
      ok: false,
      error: "Too many custom requests submitted recently. Please try again later.",
    };
  }

  try {
    const db = getDb();
    const reference = generateReference("CR");
    await db.insert(customRequests).values({
      reference,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      itemType: parsed.data.itemType,
      description: parsed.data.description,
      budgetRange: parsed.data.budgetRange,
      neededBy: parsed.data.neededBy,
      referenceImagePublicIds: parsed.data.referenceImagePublicIds,
      status: "new",
    });

    const settings = await getPublicSiteSettings();
    const env = getEnv();
    await enqueueNotification({
      type: "custom_request_owner",
      toEmail: settings.contactEmail ?? env.ORDER_NOTIFICATION_EMAIL,
      subject: `Custom order request ${reference}`,
      text: `New custom request ${reference} from ${parsed.data.name} (${parsed.data.phone}) for ${parsed.data.itemType}: ${parsed.data.description}`,
      payload: { reference },
    });

    return { ok: true, reference };
  } catch {
    return {
      ok: false,
      error: "Could not submit your request right now. Please try again.",
    };
  }
}
