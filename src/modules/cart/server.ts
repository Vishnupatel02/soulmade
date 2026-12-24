"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  cartItems,
  carts,
  productImages,
  productOptions,
  productOptionValues,
  products,
  type SelectedOptionSnapshot,
} from "@/db/schema";
import { generateOpaqueToken } from "@/lib/security";
import { calculateLineTotalPaise } from "@/lib/money";
import { resolveProductImageUrl } from "@/lib/images";
import { hasDatabaseUrl } from "@/lib/env";

const CART_COOKIE = "hc_cart_token";
const CART_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface CartViewItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  imageUrl: string | null;
  availability: "in_stock" | "made_to_order" | "sold_out";
  stockQuantity: number;
  maxPerOrder: number;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  selectedOptions: SelectedOptionSnapshot[];
}

export interface CartView {
  items: CartViewItem[];
  itemCount: number;
  subtotalPaise: number;
}

export async function getCart(): Promise<CartView> {
  if (!hasDatabaseUrl()) {
    return { items: [], itemCount: 0, subtotalPaise: 0 };
  }
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(CART_COOKIE)?.value;
    if (!token) return { items: [], itemCount: 0, subtotalPaise: 0 };

    const db = getDb();
    const [cart] = await db
      .select()
      .from(carts)
      .where(eq(carts.token, token))
      .limit(1);
    if (!cart) return { items: [], itemCount: 0, subtotalPaise: 0 };

    const rows = await db
      .select({
        id: cartItems.id,
        productId: products.id,
        productName: products.name,
        productSlug: products.slug,
        pricePaise: products.pricePaise,
        availability: products.availability,
        stockQuantity: products.stockQuantity,
        maxPerOrder: products.maxPerOrder,
        quantity: cartItems.quantity,
        selectedOptions: cartItems.selectedOptions,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(
        and(
          eq(cartItems.cartId, cart.id),
          eq(products.status, "published"),
          isNull(products.archivedAt)
        )
      )
      .orderBy(asc(products.name));

    const productIds = rows.map((r) => r.productId);
    const allImages =
      productIds.length > 0
        ? await db
            .select()
            .from(productImages)
            .where(inArray(productImages.productId, productIds))
            .orderBy(asc(productImages.sortOrder))
        : [];
    const imageMap = new Map<string, string | null>();
    for (const img of allImages) {
      if (!imageMap.has(img.productId)) {
        imageMap.set(img.productId, resolveProductImageUrl(img.cloudinaryPublicId));
      }
    }

    let itemCount = 0;
    let subtotalPaise = 0;
    const items: CartViewItem[] = rows.map((row) => {
      const selected = row.selectedOptions ?? [];
      const optionDelta = selected.reduce(
        (sum, opt) => sum + (Number.isInteger(opt.priceDeltaPaise) ? opt.priceDeltaPaise : 0),
        0
      );
      const unitPricePaise = Math.max(0, row.pricePaise + optionDelta);
      const lineTotalPaise = calculateLineTotalPaise(unitPricePaise, row.quantity);
      itemCount += row.quantity;
      subtotalPaise += lineTotalPaise;
      return {
        id: row.id,
        productId: row.productId,
        productName: row.productName,
        productSlug: row.productSlug,
        imageUrl: imageMap.get(row.productId) ?? null,
        availability: row.availability,
        stockQuantity: row.stockQuantity,
        maxPerOrder: row.maxPerOrder,
        quantity: row.quantity,
        unitPricePaise,
        lineTotalPaise,
        selectedOptions: selected,
      };
    });

    return { items, itemCount, subtotalPaise };
  } catch {
    return { items: [], itemCount: 0, subtotalPaise: 0 };
  }
}

export async function getCartCount(): Promise<number> {
  const cart = await getCart();
  return cart.itemCount;
}

async function getOrCreateCartId(): Promise<string> {
  const cookieStore = await cookies();
  let token = cookieStore.get(CART_COOKIE)?.value;
  const db = getDb();
  const expiresAt = new Date(Date.now() + CART_TTL_MS);

  if (token) {
    const [existing] = await db
      .select({ id: carts.id })
      .from(carts)
      .where(eq(carts.token, token))
      .limit(1);
    if (existing) {
      await db
        .update(carts)
        .set({ updatedAt: new Date(), expiresAt })
        .where(eq(carts.id, existing.id));
      return existing.id;
    }
  }

  token = generateOpaqueToken(24);
  const [created] = await db
    .insert(carts)
    .values({ token, expiresAt })
    .returning({ id: carts.id });

  cookieStore.set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return created.id;
}

export async function addToCartAction(params: {
  productId: string;
  quantity: number;
  selectedOptions?: SelectedOptionSnapshot[];
}): Promise<{ ok: true; itemCount: number } | { ok: false; error: string }> {
  if (!hasDatabaseUrl()) {
    return {
      ok: false,
      error: "Cart requires a configured PostgreSQL database (DATABASE_URL).",
    };
  }
  const qty = Math.floor(params.quantity);
  if (!Number.isInteger(qty) || qty <= 0) {
    return { ok: false, error: "Please select a valid quantity." };
  }

  try {
    const db = getDb();
    const [product] = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.id, params.productId),
          eq(products.status, "published"),
          isNull(products.archivedAt)
        )
      )
      .limit(1);

    if (!product) {
      return { ok: false, error: "This product is no longer available." };
    }
    if (product.availability === "sold_out") {
      return { ok: false, error: "This product is currently sold out." };
    }
    if (
      product.availability === "in_stock" &&
      product.stockQuantity > 0 &&
      product.stockQuantity < qty
    ) {
      return {
        ok: false,
        error: `Only ${product.stockQuantity} left in stock.`,
      };
    }
    if (qty > product.maxPerOrder) {
      return {
        ok: false,
        error: `Maximum ${product.maxPerOrder} per order for this item.`,
      };
    }

    // Validate selected options strictly on the server against live DB rows
    const rawSelected = params.selectedOptions ?? [];
    const prodOpts = await db
      .select()
      .from(productOptions)
      .where(eq(productOptions.productId, product.id));

    let verifiedSelected: SelectedOptionSnapshot[] = [];
    if (prodOpts.length > 0) {
      const optIds = prodOpts.map((o) => o.id);
      const optVals = await db
        .select()
        .from(productOptionValues)
        .where(inArray(productOptionValues.optionId, optIds));

      const valsByOption = new Map<string, typeof optVals>();
      for (const v of optVals) {
        const list = valsByOption.get(v.optionId);
        if (list) list.push(v);
        else valsByOption.set(v.optionId, [v]);
      }

      for (const opt of prodOpts) {
        const submitted = rawSelected.find(
          (s) => s.optionName.trim().toLowerCase() === opt.name.trim().toLowerCase()
        );
        const candidates = valsByOption.get(opt.id) ?? [];

        if (!submitted) {
          if (opt.isRequired && candidates.length > 0) {
            return { ok: false, error: `Please select ${opt.name}.` };
          }
          continue;
        }

        const matchedVal = candidates.find(
          (v) => v.label.trim().toLowerCase() === submitted.valueLabel.trim().toLowerCase()
        );
        if (!matchedVal) {
          return {
            ok: false,
            error: `Selected ${opt.name} option is no longer available.`,
          };
        }
        if (!matchedVal.isAvailable) {
          return {
            ok: false,
            error: `"${matchedVal.label}" is currently unavailable.`,
          };
        }

        verifiedSelected.push({
          optionName: opt.name,
          valueLabel: matchedVal.label,
          priceDeltaPaise: matchedVal.priceDeltaPaise,
        });
      }
    } else {
      verifiedSelected = [];
    }

    const cartId = await getOrCreateCartId();
    const selected = verifiedSelected;
    const existingRows = await db
      .select()
      .from(cartItems)
      .where(
        and(eq(cartItems.cartId, cartId), eq(cartItems.productId, product.id))
      );

    const matching = existingRows.find(
      (r) => JSON.stringify(r.selectedOptions ?? []) === JSON.stringify(selected)
    );

    const optionDelta = selected.reduce(
      (sum, opt) => sum + (Number.isInteger(opt.priceDeltaPaise) ? opt.priceDeltaPaise : 0),
      0
    );
    const unitPriceSnapshotPaise = Math.max(0, product.pricePaise + optionDelta);

    if (matching) {
      const nextQty = matching.quantity + qty;
      if (nextQty > product.maxPerOrder) {
        return {
          ok: false,
          error: `Maximum ${product.maxPerOrder} per order for this item.`,
        };
      }
      if (
        product.availability === "in_stock" &&
        product.stockQuantity > 0 &&
        nextQty > product.stockQuantity
      ) {
        return {
          ok: false,
          error: `Only ${product.stockQuantity} left in stock.`,
        };
      }
      await db
        .update(cartItems)
        .set({ quantity: nextQty, unitPriceSnapshotPaise })
        .where(eq(cartItems.id, matching.id));
    } else {
      await db.insert(cartItems).values({
        cartId,
        productId: product.id,
        quantity: qty,
        selectedOptions: selected,
        unitPriceSnapshotPaise,
      });
    }

    revalidatePath("/cart");
    revalidatePath("/", "layout");
    const updated = await getCart();
    return { ok: true, itemCount: updated.itemCount };
  } catch {
    return { ok: false, error: "Could not add item to cart. Please try again." };
  }
}

export async function updateCartItemQtyAction(
  cartItemId: string,
  quantity: number
): Promise<{ ok: boolean; error?: string }> {
  if (!hasDatabaseUrl()) {
    return { ok: false, error: "Database not configured." };
  }
  const cookieStore = await cookies();
  const token = cookieStore.get(CART_COOKIE)?.value;
  if (!token) return { ok: false, error: "Cart not found." };

  const db = getDb();
  const [cart] = await db
    .select({ id: carts.id })
    .from(carts)
    .where(eq(carts.token, token))
    .limit(1);
  if (!cart) return { ok: false, error: "Cart not found." };

  if (quantity <= 0) {
    await db
      .delete(cartItems)
      .where(and(eq(cartItems.id, cartItemId), eq(cartItems.cartId, cart.id)));
  } else {
    const qty = Math.floor(quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return { ok: false, error: "Quantity must be at least 1." };
    }
    const [row] = await db
      .select({
        cartItemId: cartItems.id,
        availability: products.availability,
        stockQuantity: products.stockQuantity,
        maxPerOrder: products.maxPerOrder,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(and(eq(cartItems.id, cartItemId), eq(cartItems.cartId, cart.id)))
      .limit(1);

    if (!row) return { ok: false, error: "Cart item not found." };
    if (row.availability === "sold_out") {
      return { ok: false, error: "This product is currently sold out." };
    }
    if (qty > row.maxPerOrder) {
      return {
        ok: false,
        error: `Maximum ${row.maxPerOrder} per order for this item.`,
      };
    }
    if (
      row.availability === "in_stock" &&
      row.stockQuantity > 0 &&
      qty > row.stockQuantity
    ) {
      return {
        ok: false,
        error: `Only ${row.stockQuantity} left in stock.`,
      };
    }

    await db
      .update(cartItems)
      .set({ quantity: qty })
      .where(and(eq(cartItems.id, cartItemId), eq(cartItems.cartId, cart.id)));
  }
  revalidatePath("/cart");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function clearCartAfterOrder(): Promise<void> {
  if (!hasDatabaseUrl()) return;
  const cookieStore = await cookies();
  const token = cookieStore.get(CART_COOKIE)?.value;
  if (!token) return;
  const db = getDb();
  const [cart] = await db
    .select({ id: carts.id })
    .from(carts)
    .where(eq(carts.token, token))
    .limit(1);
  if (!cart) return;
  await db.delete(cartItems).where(eq(cartItems.cartId, cart.id));
}
