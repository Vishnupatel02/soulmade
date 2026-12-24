"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { and, asc, eq, gte, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  auditLog,
  categories,
  customers,
  customRequests,
  orderItems,
  orders,
  orderStatusHistory,
  paymentAttempts,
  payments,
  productEnquiries,
  productImages,
  productOptions,
  productOptionValues,
  products,
  siteSettings,
} from "@/db/schema";
import {
  adminCategorySchema,
  adminLoginSchema,
  adminProductSchema,
  isSafeHttpsUrl,
  siteSettingsSchema,
} from "@/lib/validation";
import { rupeesToPaise } from "@/lib/money";
import { slugify } from "@/lib/slug";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import {
  authenticateAdmin,
  logoutAdmin,
  recordAuditLog,
  requireAdmin,
} from "@/modules/auth/session";
import {
  canTransitionOrderStatus,
  type OrderStatus,
} from "@/modules/orders/state";
import {
  enqueueNotification,
  formatOwnerOrderEmail,
  sendWhatsAppOrderAlertIfConfigured,
} from "@/lib/notifications";
import { generateReference } from "@/lib/security";
import { getEnv } from "@/lib/env";
import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { deleteFromSupabaseStorage } from "@/lib/storage/supabase";

/* -------------------------------------------------------------------------- */
/*  Auth                                                                      */
/* -------------------------------------------------------------------------- */

export async function adminLoginAction(
  _prevState: { ok?: boolean; error?: string } | null,
  formData: FormData
): Promise<{ ok?: boolean; error?: string }> {
  try {
    const hdrs = await headers();
    const ip = getClientIpFromHeaders(hdrs);
    const limit = checkRateLimit(`admin_login:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return {
        error: `Too many login attempts. Please wait ${limit.retryAfterSeconds} seconds.`,
      };
    }

    const parsed = adminLoginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Enter email and password." };
    }

    const res = await authenticateAdmin(parsed.data.email, parsed.data.password);
    if (!res.ok) {
      return { error: res.error };
    }
    return { ok: true };
  } catch (err) {
    console.error(
      "adminLoginAction error:",
      err instanceof Error ? err.message : "Unknown error"
    );
    return {
      error: "Unable to sign in right now. Please try again.",
    };
  }
}

export async function adminLogoutAction(): Promise<void> {
  await logoutAdmin();
  redirect("/admin/login");
}

/* -------------------------------------------------------------------------- */
/*  Products                                                                  */
/* -------------------------------------------------------------------------- */

function parseProductForm(formData: FormData) {
  return adminProductSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    categoryId: formData.get("categoryId"),
    shortDescription: formData.get("shortDescription") ?? "",
    description: formData.get("description") ?? "",
    materials: formData.get("materials") ?? "",
    tags: formData.get("tags") ?? "",
    priceRupees: formData.get("priceRupees"),
    compareAtPriceRupees: formData.get("compareAtPriceRupees") ?? "",
    availability: formData.get("availability"),
    stockQuantity: formData.get("stockQuantity") ?? 0,
    leadTimeDays: formData.get("leadTimeDays") ?? "",
    maxPerOrder: formData.get("maxPerOrder") ?? 10,
    isCustomisable: formData.get("isCustomisable") === "on",
    isFeatured: formData.get("isFeatured") === "on",
    meeshoUrl: formData.get("meeshoUrl") ?? "",
    meeshoEnabled: formData.get("meeshoEnabled") === "on",
    meeshoStatus: formData.get("meeshoStatus") ?? "not_listed",
    status: formData.get("status") ?? "draft",
  });
}

export async function createProductAction(
  formData: FormData
): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const admin = await requireAdmin();
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid product data." };
  }
  const d = parsed.data;
  const pricePaise = rupeesToPaise(d.priceRupees);
  const compareAtPricePaise =
    d.compareAtPriceRupees !== null ? rupeesToPaise(d.compareAtPriceRupees) : null;
  if (compareAtPricePaise !== null && compareAtPricePaise <= pricePaise) {
    return { ok: false, error: "Compare-at price must be higher than the selling price." };
  }
  if (d.meeshoEnabled && !d.meeshoUrl) {
    return {
      ok: false,
      error: "Add a valid https:// Meesho listing URL before enabling Buy on Meesho.",
    };
  }
  const slug = slugify(d.slug || d.name);
  if (!slug) return { ok: false, error: "Could not generate a valid URL slug." };

  try {
    const db = getDb();
    const [created] = await db
      .insert(products)
      .values({
        name: d.name,
        slug,
        categoryId: d.categoryId,
        shortDescription: d.shortDescription,
        description: d.description,
        materials: d.materials,
        tags: d.tags,
        pricePaise,
        compareAtPricePaise,
        availability: d.availability,
        stockQuantity: d.stockQuantity,
        leadTimeDays: d.leadTimeDays,
        maxPerOrder: d.maxPerOrder,
        isCustomisable: d.isCustomisable,
        isFeatured: d.isFeatured,
        meeshoUrl: d.meeshoUrl,
        meeshoEnabled: d.meeshoEnabled,
        meeshoStatus: d.meeshoStatus,
        status: d.status,
      })
      .returning({ id: products.id });

    await recordAuditLog({
      adminUserId: admin.id,
      action: "product.created",
      entityType: "product",
      entityId: created.id,
      metadata: { name: d.name, status: d.status },
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/admin/products");
    return { ok: true, id: created.id };
  } catch {
    return { ok: false, error: "Could not create product. The slug may already exist." };
  }
}

export async function updateProductAction(
  productId: string,
  formData: FormData
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireAdmin();
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid product data." };
  }
  const d = parsed.data;
  const pricePaise = rupeesToPaise(d.priceRupees);
  const compareAtPricePaise =
    d.compareAtPriceRupees !== null ? rupeesToPaise(d.compareAtPriceRupees) : null;
  if (compareAtPricePaise !== null && compareAtPricePaise <= pricePaise) {
    return { ok: false, error: "Compare-at price must be higher than the selling price." };
  }
  if (d.meeshoEnabled && !d.meeshoUrl) {
    return {
      ok: false,
      error: "Add a valid https:// Meesho listing URL before enabling Buy on Meesho.",
    };
  }
  const slug = slugify(d.slug || d.name);

  try {
    const db = getDb();
    const updatePayload: Partial<typeof products.$inferInsert> = {
      name: d.name,
      slug,
      categoryId: d.categoryId,
      shortDescription: d.shortDescription,
      tags: d.tags,
      pricePaise,
      compareAtPricePaise,
      availability: d.availability,
      isCustomisable: d.isCustomisable,
      isFeatured: d.isFeatured,
      meeshoUrl: d.meeshoUrl,
      meeshoEnabled: d.meeshoEnabled,
      meeshoStatus: d.meeshoStatus,
      status: d.status,
      updatedAt: new Date(),
    };
    // Preserve existing DB columns when omitted from the simplified product form
    if (formData.has("description")) updatePayload.description = d.description;
    if (formData.has("materials")) updatePayload.materials = d.materials;
    if (formData.has("stockQuantity")) updatePayload.stockQuantity = d.stockQuantity;
    if (formData.has("leadTimeDays")) updatePayload.leadTimeDays = d.leadTimeDays;
    if (formData.has("maxPerOrder")) updatePayload.maxPerOrder = d.maxPerOrder;

    await db
      .update(products)
      .set(updatePayload)
      .where(eq(products.id, productId));

    await recordAuditLog({
      adminUserId: admin.id,
      action: "product.updated",
      entityType: "product",
      entityId: productId,
      metadata: { name: d.name, status: d.status },
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath(`/product/${slug}`);
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${productId}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update product. Check slug uniqueness." };
  }
}

export async function archiveProductAction(productId: string): Promise<void> {
  const admin = await requireAdmin();
  const db = getDb();
  await db
    .update(products)
    .set({ archivedAt: new Date(), status: "draft", updatedAt: new Date() })
    .where(eq(products.id, productId));
  await recordAuditLog({
    adminUserId: admin.id,
    action: "product.archived",
    entityType: "product",
    entityId: productId,
  });
  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
}

export async function deleteProductAction(
  productId: string
): Promise<{ ok: boolean; hasOrders?: boolean; error?: string }> {
  const admin = await requireAdmin();
  const db = getDb();
  try {
    // Check historical order references before attempting permanent deletion
    const orderRefRows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(orderItems)
      .where(eq(orderItems.productId, productId));
    if ((orderRefRows[0]?.count ?? 0) > 0) {
      return {
        ok: false,
        hasOrders: true,
        error:
          "This product is referenced by existing order(s) and cannot be permanently deleted. Archive it instead to hide it from the storefront while preserving order history.",
      };
    }

    const [productRow] = await db
      .select({ id: products.id, name: products.name })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);
    if (!productRow) {
      return { ok: false, error: "Product not found." };
    }

    // Snapshot image references so we only delete unshared storage files after commit
    const productImgRows = await db
      .select({ ref: productImages.cloudinaryPublicId })
      .from(productImages)
      .where(eq(productImages.productId, productId));

    await db.transaction(async (tx) => {
      await tx.delete(products).where(eq(products.id, productId));
      await tx.insert(auditLog).values({
        adminUserId: admin.id,
        action: "product.deleted",
        entityType: "product",
        entityId: productId,
        metadata: { name: productRow.name },
      });
    });

    // Delete Supabase Storage objects ONLY when no other product_images row references them
    const uniqueRefs = [...new Set(productImgRows.map((r) => r.ref).filter(Boolean))];
    for (const ref of uniqueRefs) {
      const stillUsed = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(productImages)
        .where(eq(productImages.cloudinaryPublicId, ref));
      if ((stillUsed[0]?.count ?? 0) === 0) {
        await deleteFromSupabaseStorage(ref);
      }
    }

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/admin/products");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Could not delete this product. If it is attached to an order, archive it instead.",
    };
  }
}

export async function deleteOrderAction(
  orderId: string
): Promise<{ ok: true; orderNumber: string } | { ok: false; error: string }> {
  const admin = await requireAdmin();
  const db = getDb();
  try {
    const [orderRow] = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        totalPaise: orders.totalPaise,
        paymentMethod: orders.paymentMethod,
        paymentStatus: orders.paymentStatus,
      })
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!orderRow) {
      return { ok: false, error: "Order not found or already deleted." };
    }

    // Protect gateway payment records (FK is also RESTRICT)
    const paymentRows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(payments)
      .where(eq(payments.orderId, orderId));

    if ((paymentRows[0]?.count ?? 0) > 0) {
      return {
        ok: false,
        error:
          "This order has a recorded gateway payment and cannot be permanently deleted. Cancel or update its status instead. Deleting an order never refunds or reverses any real payment.",
      };
    }

    await db.transaction(async (tx) => {
      await tx
        .update(paymentAttempts)
        .set({ orderId: null })
        .where(eq(paymentAttempts.orderId, orderId));
      await tx
        .update(customRequests)
        .set({ orderId: null })
        .where(eq(customRequests.orderId, orderId));

      await tx.delete(orders).where(eq(orders.id, orderId));

      await tx.insert(auditLog).values({
        adminUserId: admin.id,
        action: "order.deleted",
        entityType: "order",
        entityId: orderId,
        metadata: {
          orderNumber: orderRow.orderNumber,
          totalPaise: orderRow.totalPaise,
          paymentMethod: orderRow.paymentMethod,
          paymentStatus: orderRow.paymentStatus,
        },
      });
    });

    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    return { ok: true, orderNumber: orderRow.orderNumber };
  } catch {
    return {
      ok: false,
      error: "Could not delete order. It may have protected payment records.",
    };
  }
}

export async function addProductImageAction(params: {
  productId: string;
  imageRef: string;
  altText: string;
  optionValueId?: string | null;
}): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  if (!params.imageRef.trim()) return { ok: false, error: "Image path is required." };
  const db = getDb();
  const existing = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(productImages)
    .where(eq(productImages.productId, params.productId));
  await db.insert(productImages).values({
    productId: params.productId,
    optionValueId: params.optionValueId ?? null,
    cloudinaryPublicId: params.imageRef.trim(),
    altText: params.altText.trim(),
    sortOrder: existing[0]?.count ?? 0,
  });
  revalidatePath(`/admin/products/${params.productId}`);
  revalidatePath("/shop");
  revalidatePath("/");
  return { ok: true };
}

export async function assignImageToOptionValueAction(params: {
  imageId: string;
  productId: string;
  optionValueId: string | null;
}): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  try {
    const db = getDb();
    await db
      .update(productImages)
      .set({ optionValueId: params.optionValueId })
      .where(
        and(
          eq(productImages.id, params.imageId),
          eq(productImages.productId, params.productId)
        )
      );
    revalidatePath(`/admin/products/${params.productId}`);
    revalidatePath("/shop");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not assign image to colour." };
  }
}

export async function reorderProductImageAction(params: {
  imageId: string;
  productId: string;
  direction: "primary" | "prev" | "next";
}): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  try {
    const db = getDb();
    const all = await db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, params.productId))
      .orderBy(asc(productImages.sortOrder), asc(productImages.createdAt));

    const target = all.find((img) => img.id === params.imageId);
    if (!target) return { ok: false, error: "Image not found." };

    const group = all.filter((img) => img.optionValueId === target.optionValueId);
    const idx = group.findIndex((img) => img.id === target.id);
    if (idx === -1) return { ok: false, error: "Image not found." };

    const nextGroup = [...group];
    if (params.direction === "primary") {
      const [moved] = nextGroup.splice(idx, 1);
      nextGroup.unshift(moved);
    } else if (params.direction === "prev" && idx > 0) {
      [nextGroup[idx - 1], nextGroup[idx]] = [nextGroup[idx], nextGroup[idx - 1]];
    } else if (params.direction === "next" && idx < nextGroup.length - 1) {
      [nextGroup[idx + 1], nextGroup[idx]] = [nextGroup[idx], nextGroup[idx + 1]];
    } else {
      return { ok: true };
    }

    await Promise.all(
      nextGroup.map((img, order) =>
        db
          .update(productImages)
          .set({ sortOrder: order })
          .where(eq(productImages.id, img.id))
      )
    );
    revalidatePath(`/admin/products/${params.productId}`);
    revalidatePath("/shop");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not reorder image." };
  }
}

export async function addColourVariantAction(params: {
  productId: string;
  colourLabel: string;
}): Promise<{ ok: true; optionValueId: string } | { ok: false; error: string }> {
  await requireAdmin();
  const label = params.colourLabel.trim();
  if (!label) return { ok: false, error: "Enter a colour name." };
  try {
    const db = getDb();
    const existingOpts = await db
      .select()
      .from(productOptions)
      .where(eq(productOptions.productId, params.productId))
      .orderBy(asc(productOptions.sortOrder));

    let colourOpt = existingOpts.find((o) =>
      /colou?r/i.test(o.name.trim())
    );
    if (!colourOpt) {
      const [created] = await db
        .insert(productOptions)
        .values({
          productId: params.productId,
          name: "Colour",
          inputType: "radio",
          isRequired: true,
          sortOrder: 0,
        })
        .returning();
      colourOpt = created;
    }

    const existingVals = await db
      .select()
      .from(productOptionValues)
      .where(eq(productOptionValues.optionId, colourOpt.id));

    if (existingVals.some((v) => v.label.trim().toLowerCase() === label.toLowerCase())) {
      return { ok: false, error: `"${label}" already exists for this product.` };
    }

    const [createdVal] = await db
      .insert(productOptionValues)
      .values({
        optionId: colourOpt.id,
        label,
        priceDeltaPaise: 0,
        isAvailable: true,
        sortOrder: existingVals.length,
      })
      .returning({ id: productOptionValues.id });

    revalidatePath(`/admin/products/${params.productId}`);
    return { ok: true, optionValueId: createdVal.id };
  } catch {
    return { ok: false, error: "Could not add colour variant." };
  }
}

export async function renameOptionValueAction(params: {
  optionValueId: string;
  productId: string;
  newLabel: string;
}): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const label = params.newLabel.trim();
  if (!label) return { ok: false, error: "Colour name cannot be empty." };
  try {
    const db = getDb();
    await db
      .update(productOptionValues)
      .set({ label })
      .where(eq(productOptionValues.id, params.optionValueId));
    revalidatePath(`/admin/products/${params.productId}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not rename colour variant." };
  }
}

export async function deleteOptionValueAction(params: {
  optionValueId: string;
  productId: string;
}): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  try {
    const db = getDb();
    await db
      .delete(productOptionValues)
      .where(eq(productOptionValues.id, params.optionValueId));
    revalidatePath(`/admin/products/${params.productId}`);
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not remove colour variant." };
  }
}

export async function deleteProductImageAction(
  imageId: string,
  productId: string
): Promise<void> {
  await requireAdmin();
  const db = getDb();
  const [img] = await db
    .select({ cloudinaryPublicId: productImages.cloudinaryPublicId })
    .from(productImages)
    .where(eq(productImages.id, imageId))
    .limit(1);
  if (img?.cloudinaryPublicId) {
    await deleteFromSupabaseStorage(img.cloudinaryPublicId);
  }
  await db.delete(productImages).where(eq(productImages.id, imageId));
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/shop");
}

export async function addProductOptionAction(params: {
  productId: string;
  name: string;
  inputType: "radio" | "select";
  valuesCsv: string;
}): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const name = params.name.trim();
  const labels = params.valuesCsv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!name || labels.length === 0) {
    return { ok: false, error: "Provide an option name and at least one comma-separated value." };
  }
  const db = getDb();
  const [opt] = await db
    .insert(productOptions)
    .values({
      productId: params.productId,
      name,
      inputType: params.inputType,
      isRequired: true,
    })
    .returning({ id: productOptions.id });

  for (let i = 0; i < labels.length; i += 1) {
    const raw = labels[i];
    // Optional syntax: "Large (+150)" or "Rose pink"
    const match = raw.match(/^(.*?)\s*\(\+(\d+(?:\.\d+)?)\)$/);
    const label = match ? match[1].trim() : raw;
    const priceDeltaPaise = match ? rupeesToPaise(Number(match[2])) : 0;
    await db.insert(productOptionValues).values({
      optionId: opt.id,
      label,
      priceDeltaPaise,
      sortOrder: i,
    });
  }
  revalidatePath(`/admin/products/${params.productId}`);
  return { ok: true };
}

export async function deleteProductOptionAction(
  optionId: string,
  productId: string
): Promise<void> {
  await requireAdmin();
  const db = getDb();
  await db.delete(productOptions).where(eq(productOptions.id, optionId));
  revalidatePath(`/admin/products/${productId}`);
}

export async function adjustStockAction(
  productId: string,
  newQuantity: number
): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  const qty = Math.max(0, Math.floor(newQuantity));
  const db = getDb();
  await db
    .update(products)
    .set({
      stockQuantity: qty,
      availability: qty === 0 ? "sold_out" : "in_stock",
      updatedAt: new Date(),
    })
    .where(eq(products.id, productId));
  await recordAuditLog({
    adminUserId: admin.id,
    action: "inventory.adjusted",
    entityType: "product",
    entityId: productId,
    metadata: { newQuantity: qty },
  });
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/*  Categories                                                                */
/* -------------------------------------------------------------------------- */

export async function createCategoryAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  const parsed = adminCategorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    description: formData.get("description") ?? "",
    sortOrder: formData.get("sortOrder") ?? 0,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid category." };
  }
  const slug = slugify(parsed.data.slug || parsed.data.name);
  try {
    const db = getDb();
    await db.insert(categories).values({
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      sortOrder: parsed.data.sortOrder,
    });
    await recordAuditLog({
      adminUserId: admin.id,
      action: "category.created",
      entityType: "category",
      metadata: { name: parsed.data.name, slug },
    });
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/admin/categories");
    return { ok: true };
  } catch {
    return { ok: false, error: "Category slug already exists." };
  }
}

export async function archiveCategoryAction(categoryId: string): Promise<void> {
  const admin = await requireAdmin();
  const db = getDb();
  await db
    .update(categories)
    .set({ archivedAt: new Date(), updatedAt: new Date() })
    .where(eq(categories.id, categoryId));
  await recordAuditLog({
    adminUserId: admin.id,
    action: "category.archived",
    entityType: "category",
    entityId: categoryId,
  });
  revalidatePath("/admin/categories");
  revalidatePath("/shop");
}

/* -------------------------------------------------------------------------- */
/*  Orders                                                                    */
/* -------------------------------------------------------------------------- */

export async function updateOrderStatusAction(params: {
  orderId: string;
  toStatus: OrderStatus;
  note?: string;
  trackingNumber?: string;
  trackingUrl?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, params.orderId))
    .limit(1);
  if (!order) return { ok: false, error: "Order not found." };

  const trackingUrl = params.trackingUrl?.trim() || null;
  if (trackingUrl && !isSafeHttpsUrl(trackingUrl)) {
    return { ok: false, error: "Tracking URL must start with https://." };
  }

  const fromStatus = order.status as OrderStatus;
  const statusChanged = fromStatus !== params.toStatus;
  if (statusChanged && !canTransitionOrderStatus(fromStatus, params.toStatus)) {
    return {
      ok: false,
      error: `Cannot transition order from "${fromStatus}" to "${params.toStatus}".`,
    };
  }

  const nextPaymentStatus =
    params.toStatus === "paid"
      ? "paid"
      : params.toStatus === "refunded"
        ? "refunded"
        : order.paymentStatus;

  await db
    .update(orders)
    .set({
      status: params.toStatus,
      paymentStatus: nextPaymentStatus,
      trackingNumber: params.trackingNumber?.trim() || order.trackingNumber,
      trackingUrl: trackingUrl ?? order.trackingUrl,
      updatedAt: new Date(),
    })
    .where(eq(orders.id, order.id));

  if (statusChanged) {
    await db.insert(orderStatusHistory).values({
      orderId: order.id,
      fromStatus,
      toStatus: params.toStatus,
      note: params.note?.trim() || null,
      changedBy: admin.email,
    });
    if (order.contactEmail) {
      await enqueueNotification({
        type: "order_status_customer",
        toEmail: order.contactEmail,
        subject: `Order ${order.orderNumber} update: ${params.toStatus}`,
        text: `Your order ${order.orderNumber} status is now ${params.toStatus}.${params.note ? ` Note: ${params.note}` : ""}`,
        payload: { orderNumber: order.orderNumber, toStatus: params.toStatus },
      });
    }
  }

  await recordAuditLog({
    adminUserId: admin.id,
    action: "order.status_changed",
    entityType: "order",
    entityId: order.id,
    metadata: { fromStatus, toStatus: params.toStatus },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order.id}`);
  revalidatePath("/admin");
  return { ok: true };
}

/**
 * Verifies a pending UPI payment attempt, commits inventory conditionally,
 * creates the REAL confirmed `orders` row (`paid`), and ONLY THEN sends
 * the owner notification email (deduplicated by orderNumber).
 */
export async function verifyUpiAttemptAction(
  attemptId: string
): Promise<{ ok: true; orderNumber: string } | { ok: false; error: string }> {
  const admin = await requireAdmin();
  const db = getDb();

  const [attempt] = await db
    .select()
    .from(paymentAttempts)
    .where(eq(paymentAttempts.id, attemptId))
    .limit(1);

  if (!attempt) {
    return { ok: false, error: "Payment attempt not found." };
  }
  if (attempt.status === "confirmed") {
    return { ok: false, error: "This payment attempt was already confirmed." };
  }
  if (attempt.status !== "pending_verification") {
    return { ok: false, error: `Cannot confirm attempt with status "${attempt.status}".` };
  }

  // Conditional stock decrement ONLY when payment is verified and stock is tracked (> 0)
  for (const line of attempt.items) {
    if (line.availability === "in_stock") {
      const [currentProd] = await db
        .select({ stockQuantity: products.stockQuantity })
        .from(products)
        .where(eq(products.id, line.productId))
        .limit(1);

      if (!currentProd || currentProd.stockQuantity <= 0) {
        continue;
      }

      const updated = await db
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

      if (updated.length === 0) {
        return {
          ok: false,
          error: `Insufficient stock for "${line.productName}". Restock or refund manually.`,
        };
      }
      if (updated[0].stockQuantity === 0) {
        await db
          .update(products)
          .set({ availability: "sold_out", updatedAt: new Date() })
          .where(eq(products.id, line.productId));
      }
    }
  }

  // Upsert customer by normalised phone
  const [existingCustomer] = await db
    .select()
    .from(customers)
    .where(eq(customers.phone, attempt.contactPhone))
    .limit(1);

  let customerId: string;
  if (existingCustomer) {
    customerId = existingCustomer.id;
  } else {
    const [created] = await db
      .insert(customers)
      .values({
        name: attempt.contactName,
        phone: attempt.contactPhone,
        email: attempt.contactEmail,
        defaultAddress: attempt.shippingAddress,
      })
      .returning({ id: customers.id });
    customerId = created.id;
  }

  const orderNumber = generateReference("HM");
  const [createdOrder] = await db
    .insert(orders)
    .values({
      orderNumber,
      customerId,
      contactName: attempt.contactName,
      contactPhone: attempt.contactPhone,
      contactEmail: attempt.contactEmail,
      shippingAddress: attempt.shippingAddress,
      orderNote: attempt.orderNote,
      status: "paid",
      paymentMethod: "upi_manual",
      paymentStatus: "paid",
      subtotalPaise: attempt.subtotalPaise,
      shippingPaise: attempt.shippingPaise,
      discountPaise: 0,
      totalPaise: attempt.totalPaise,
      currency: "INR",
      deliveryMethod: attempt.deliveryMethod,
      upiApp: attempt.upiApp,
      upiReference: attempt.upiReference,
    })
    .returning();

  for (const line of attempt.items) {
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
    toStatus: "paid",
    note: `UPI payment verified by ${admin.email} (Ref: ${attempt.attemptReference}${attempt.upiReference ? `, UTR: ${attempt.upiReference}` : ""}).`,
    changedBy: admin.email,
  });

  await db
    .update(paymentAttempts)
    .set({
      status: "confirmed",
      orderId: createdOrder.id,
      updatedAt: new Date(),
    })
    .where(eq(paymentAttempts.id, attempt.id));

  await recordAuditLog({
    adminUserId: admin.id,
    action: "payment_attempt.verified",
    entityType: "order",
    entityId: createdOrder.id,
    metadata: { attemptReference: attempt.attemptReference, orderNumber },
  });

  const settings = await getPublicSiteSettings();
  const env = getEnv();
  const notificationData = {
    orderNumber,
    customerName: attempt.contactName,
    customerPhone: attempt.contactPhone,
    customerEmail: attempt.contactEmail,
    shippingAddress: attempt.shippingAddress,
    items: attempt.items.map((l) => ({
      productName: l.productName,
      selectedOptions:
        l.selectedOptions && l.selectedOptions.length > 0
          ? l.selectedOptions.map((o) => `${o.optionName}: ${o.valueLabel}`).join(", ")
          : null,
      quantity: l.quantity,
      unitPricePaise: l.unitPricePaise,
      lineTotalPaise: l.lineTotalPaise,
    })),
    totalPaise: attempt.totalPaise,
    paymentMethod: "upi_manual" as const,
    paymentStatus: "paid",
    orderStatus: "paid",
    orderDate: createdOrder.placedAt,
    orderNote: attempt.orderNote,
  };
  const ownerEmail = formatOwnerOrderEmail(notificationData);

  await Promise.all([
    enqueueNotification({
      type: "order_received_owner",
      toEmail: settings.contactEmail ?? env.ORDER_NOTIFICATION_EMAIL,
      subject: ownerEmail.subject,
      text: ownerEmail.text,
      payload: { orderNumber, totalPaise: attempt.totalPaise },
      dedupeOrderNumber: orderNumber,
    }),
    sendWhatsAppOrderAlertIfConfigured({
      toPhone: settings.whatsappNumber,
      data: notificationData,
    }),
    attempt.contactEmail
      ? enqueueNotification({
          type: "order_received_customer",
          toEmail: attempt.contactEmail,
          subject: `Order confirmed: ${orderNumber}`,
          text: `Your UPI payment has been verified and order ${orderNumber} is confirmed. Total: INR ${(attempt.totalPaise / 100).toFixed(2)}.`,
          payload: { orderNumber, totalPaise: attempt.totalPaise },
          dedupeOrderNumber: orderNumber,
        })
      : Promise.resolve(),
  ]);

  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return { ok: true, orderNumber };
}

export async function rejectUpiAttemptAction(attemptId: string): Promise<void> {
  const admin = await requireAdmin();
  const db = getDb();
  await db
    .update(paymentAttempts)
    .set({ status: "rejected", updatedAt: new Date() })
    .where(eq(paymentAttempts.id, attemptId));
  await recordAuditLog({
    adminUserId: admin.id,
    action: "payment_attempt.rejected",
    entityType: "payment_attempt",
    entityId: attemptId,
  });
  revalidatePath("/admin/orders");
}

/* -------------------------------------------------------------------------- */
/*  Enquiries & Custom Requests                                               */
/* -------------------------------------------------------------------------- */

export async function updateEnquiryAction(params: {
  id: string;
  status: "new" | "replied" | "closed";
  adminNotes?: string;
}): Promise<{ ok: boolean }> {
  const admin = await requireAdmin();
  const db = getDb();
  await db
    .update(productEnquiries)
    .set({
      status: params.status,
      adminNotes: params.adminNotes?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(productEnquiries.id, params.id));
  await recordAuditLog({
    adminUserId: admin.id,
    action: "enquiry.updated",
    entityType: "product_enquiry",
    entityId: params.id,
    metadata: { status: params.status },
  });
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
  return { ok: true };
}

export async function updateCustomRequestAction(params: {
  id: string;
  status: "new" | "contacted" | "quoted" | "converted" | "declined" | "closed";
  adminNotes?: string;
}): Promise<{ ok: boolean }> {
  const admin = await requireAdmin();
  const db = getDb();
  await db
    .update(customRequests)
    .set({
      status: params.status,
      adminNotes: params.adminNotes?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(customRequests.id, params.id));
  await recordAuditLog({
    adminUserId: admin.id,
    action: "custom_request.updated",
    entityType: "custom_request",
    entityId: params.id,
    metadata: { status: params.status },
  });
  revalidatePath("/admin/custom-requests");
  revalidatePath("/admin");
  return { ok: true };
}

/* -------------------------------------------------------------------------- */
/*  Site & Meesho Settings                                                    */
/* -------------------------------------------------------------------------- */

export async function updateSiteSettingsAction(
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  const parsed = siteSettingsSchema.safeParse({
    storeName: formData.get("storeName") ?? "",
    contactEmail: formData.get("contactEmail") ?? "",
    contactPhone: formData.get("contactPhone") ?? "",
    whatsappNumber: formData.get("whatsappNumber") ?? "",
    shippingFlatRupees: formData.get("shippingFlatRupees") ?? 0,
    freeShippingThresholdRupees: formData.get("freeShippingThresholdRupees") ?? "",
    localPickupEnabled: formData.get("localPickupEnabled") === "on",
    codEnabled: formData.get("codEnabled") === "on",
    defaultLeadTimeDays: formData.get("defaultLeadTimeDays") ?? "",
    announcement: formData.get("announcement") ?? "",
    businessAddress: formData.get("businessAddress") ?? "",
    gstNumber: formData.get("gstNumber") ?? "",
    upiId: formData.get("upiId") ?? "",
    upiPayeeName: formData.get("upiPayeeName") ?? "",
    meeshoShopUrl: formData.get("meeshoShopUrl") ?? "",
    meeshoSectionEnabled: formData.get("meeshoSectionEnabled") === "on",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check settings values.",
    };
  }
  const d = parsed.data;
  const db = getDb();

  const values = {
    id: 1,
    storeName: d.storeName,
    contactEmail: d.contactEmail,
    contactPhone: d.contactPhone,
    whatsappNumber: d.whatsappNumber,
    shippingFlatPaise: rupeesToPaise(d.shippingFlatRupees),
    freeShippingThresholdPaise:
      d.freeShippingThresholdRupees !== null
        ? rupeesToPaise(d.freeShippingThresholdRupees)
        : null,
    localPickupEnabled: d.localPickupEnabled,
    codEnabled: d.codEnabled,
    defaultLeadTimeDays: d.defaultLeadTimeDays,
    announcement: d.announcement,
    businessAddress: d.businessAddress,
    gstNumber: d.gstNumber,
    upiId: d.upiId,
    upiPayeeName: d.upiPayeeName,
    meeshoShopUrl: d.meeshoShopUrl,
    meeshoSectionEnabled: d.meeshoSectionEnabled,
    updatedAt: new Date(),
  };

  await db
    .insert(siteSettings)
    .values(values)
    .onConflictDoUpdate({ target: siteSettings.id, set: values });

  await recordAuditLog({
    adminUserId: admin.id,
    action: "settings.updated",
    entityType: "site_settings",
    entityId: "1",
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { ok: true };
}
