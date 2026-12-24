import { cache } from "react";
import { and, asc, desc, eq, ilike, inArray, isNull, or } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  categories,
  productImages,
  productOptions,
  productOptionValues,
  products,
  siteSettings,
} from "@/db/schema";
import { CONFIRMED_CATEGORIES } from "@/lib/site";
import { resolveProductImageUrl } from "@/lib/images";
import { expandSearchTerms } from "@/lib/search";
import { hasDatabaseUrl } from "@/lib/env";

export interface PublicSiteSettings {
  storeName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  whatsappNumber: string | null;
  shippingFlatPaise: number;
  freeShippingThresholdPaise: number | null;
  localPickupEnabled: boolean;
  codEnabled: boolean;
  defaultLeadTimeDays: number | null;
  announcement: string | null;
  businessAddress: string | null;
  gstNumber: string | null;
  upiId: string | null;
  upiPayeeName: string | null;
  meeshoShopUrl: string | null;
  meeshoSectionEnabled: boolean;
}

const DEFAULT_SETTINGS: PublicSiteSettings = {
  storeName: null,
  contactEmail: null,
  contactPhone: null,
  whatsappNumber: null,
  shippingFlatPaise: 0,
  freeShippingThresholdPaise: null,
  localPickupEnabled: false,
  codEnabled: true,
  defaultLeadTimeDays: null,
  announcement: null,
  businessAddress: null,
  gstNumber: null,
  upiId: null,
  upiPayeeName: null,
  meeshoShopUrl: null,
  meeshoSectionEnabled: false,
};

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
}

export interface PublicProductCard {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  pricePaise: number;
  compareAtPricePaise: number | null;
  availability: "in_stock" | "made_to_order" | "sold_out";
  stockQuantity: number;
  leadTimeDays: number | null;
  isFeatured: boolean;
  meeshoUrl: string | null;
  meeshoEnabled: boolean;
  meeshoStatus: "not_listed" | "listed" | "out_of_stock" | "paused";
  categoryName: string;
  categorySlug: string;
  primaryImageUrl: string | null;
  primaryImageAlt: string;
}

export interface PublicProductDetail extends PublicProductCard {
  description: string | null;
  materials: string | null;
  maxPerOrder: number;
  isCustomisable: boolean;
  images: Array<{
    id: string;
    optionValueId: string | null;
    url: string;
    altText: string;
    width: number | null;
    height: number | null;
  }>;
  options: Array<{
    id: string;
    name: string;
    inputType: "select" | "radio";
    isRequired: boolean;
    values: Array<{
      id: string;
      label: string;
      priceDeltaPaise: number;
      isAvailable: boolean;
    }>;
  }>;
}

/**
 * Request-scoped deduplicated site settings lookup (eliminates duplicate Neon RTT
 * between StorefrontLayout and page components within the same render).
 */
export const getPublicSiteSettings = cache(async (): Promise<PublicSiteSettings> => {
  if (!hasDatabaseUrl()) return DEFAULT_SETTINGS;
  try {
    const db = getDb();
    const [row] = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    if (!row) return DEFAULT_SETTINGS;
    return {
      storeName: row.storeName,
      contactEmail: row.contactEmail,
      contactPhone: row.contactPhone,
      whatsappNumber: row.whatsappNumber,
      shippingFlatPaise: row.shippingFlatPaise,
      freeShippingThresholdPaise: row.freeShippingThresholdPaise,
      localPickupEnabled: row.localPickupEnabled,
      codEnabled: row.codEnabled,
      defaultLeadTimeDays: row.defaultLeadTimeDays,
      announcement: row.announcement,
      businessAddress: row.businessAddress,
      gstNumber: row.gstNumber,
      upiId: row.upiId,
      upiPayeeName: row.upiPayeeName,
      meeshoShopUrl: row.meeshoShopUrl,
      meeshoSectionEnabled: row.meeshoSectionEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
});

export const getPublicCategories = cache(async (): Promise<{
  categories: PublicCategory[];
  dbAvailable: boolean;
}> => {
  if (!hasDatabaseUrl()) {
    return {
      dbAvailable: false,
      categories: CONFIRMED_CATEGORIES.map((c, idx) => ({
        id: c.slug,
        name: c.name,
        slug: c.slug,
        description: c.summary,
        sortOrder: idx + 1,
      })),
    };
  }
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(categories)
      .where(isNull(categories.archivedAt))
      .orderBy(asc(categories.sortOrder), asc(categories.name));

    if (rows.length === 0) {
      return {
        dbAvailable: true,
        categories: CONFIRMED_CATEGORIES.map((c, idx) => ({
          id: c.slug,
          name: c.name,
          slug: c.slug,
          description: c.summary,
          sortOrder: idx + 1,
        })),
      };
    }

    return {
      dbAvailable: true,
      categories: rows.map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        description: r.description,
        sortOrder: r.sortOrder,
      })),
    };
  } catch {
    return {
      dbAvailable: false,
      categories: CONFIRMED_CATEGORIES.map((c, idx) => ({
        id: c.slug,
        name: c.name,
        slug: c.slug,
        description: c.summary,
        sortOrder: idx + 1,
      })),
    };
  }
});

export type CatalogSort = "newest" | "price_asc" | "price_desc";

export async function getPublicProducts(params?: {
  categorySlug?: string;
  query?: string;
  sort?: CatalogSort;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<{ products: PublicProductCard[]; dbAvailable: boolean }> {
  if (!hasDatabaseUrl()) {
    return { products: [], dbAvailable: false };
  }
  try {
    const db = getDb();
    const conditions = [
      eq(products.status, "published"),
      isNull(products.archivedAt),
      isNull(categories.archivedAt),
    ];

    if (params?.categorySlug) {
      conditions.push(eq(categories.slug, params.categorySlug));
    }
    if (params?.featuredOnly) {
      conditions.push(eq(products.isFeatured, true));
    }
    if (params?.query && params.query.trim().length > 0) {
      const terms = expandSearchTerms(params.query);
      if (terms.length > 0) {
        const termChecks = terms.flatMap((term) => {
          const pattern = `%${term}%`;
          return [
            ilike(products.name, pattern),
            ilike(categories.name, pattern),
            ilike(products.shortDescription, pattern),
            ilike(products.description, pattern),
            ilike(products.materials, pattern),
            ilike(products.tags, pattern),
          ];
        });
        conditions.push(or(...termChecks)!);
      }
    }

    const orderBy =
      params?.sort === "price_asc"
        ? asc(products.pricePaise)
        : params?.sort === "price_desc"
          ? desc(products.pricePaise)
          : desc(products.createdAt);

    const baseQuery = db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        shortDescription: products.shortDescription,
        pricePaise: products.pricePaise,
        compareAtPricePaise: products.compareAtPricePaise,
        availability: products.availability,
        stockQuantity: products.stockQuantity,
        leadTimeDays: products.leadTimeDays,
        isFeatured: products.isFeatured,
        meeshoUrl: products.meeshoUrl,
        meeshoEnabled: products.meeshoEnabled,
        meeshoStatus: products.meeshoStatus,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(and(...conditions))
      .orderBy(orderBy)
      .limit(params?.limit ?? 60);

    const rows = await baseQuery;
    if (rows.length === 0) return { products: [], dbAvailable: true };

    const productIds = rows.map((r) => r.id);
    const allImages = await db
      .select()
      .from(productImages)
      .where(inArray(productImages.productId, productIds))
      .orderBy(asc(productImages.sortOrder));

    const firstImageByProduct = new Map<
      string,
      { url: string | null; alt: string }
    >();
    for (const img of allImages) {
      if (!firstImageByProduct.has(img.productId)) {
        firstImageByProduct.set(img.productId, {
          url: resolveProductImageUrl(img.cloudinaryPublicId),
          alt: img.altText,
        });
      }
    }

    return {
      dbAvailable: true,
      products: rows.map((row) => {
        const img = firstImageByProduct.get(row.id);
        return {
          ...row,
          primaryImageUrl: img?.url ?? null,
          primaryImageAlt: img?.alt || row.name,
        };
      }),
    };
  } catch {
    return { products: [], dbAvailable: false };
  }
}

export async function getPublicProductBySlug(
  slug: string
): Promise<PublicProductDetail | null> {
  if (!hasDatabaseUrl()) return null;
  try {
    const db = getDb();
    const [row] = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        shortDescription: products.shortDescription,
        description: products.description,
        materials: products.materials,
        pricePaise: products.pricePaise,
        compareAtPricePaise: products.compareAtPricePaise,
        availability: products.availability,
        stockQuantity: products.stockQuantity,
        leadTimeDays: products.leadTimeDays,
        maxPerOrder: products.maxPerOrder,
        isCustomisable: products.isCustomisable,
        isFeatured: products.isFeatured,
        meeshoUrl: products.meeshoUrl,
        meeshoEnabled: products.meeshoEnabled,
        meeshoStatus: products.meeshoStatus,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(
        and(
          eq(products.slug, slug),
          eq(products.status, "published"),
          isNull(products.archivedAt)
        )
      )
      .limit(1);

    if (!row) return null;

    const [imagesRaw, optionsRaw] = await Promise.all([
      db
        .select()
        .from(productImages)
        .where(eq(productImages.productId, row.id))
        .orderBy(asc(productImages.sortOrder)),
      db
        .select()
        .from(productOptions)
        .where(eq(productOptions.productId, row.id))
        .orderBy(asc(productOptions.sortOrder)),
    ]);

    const images = imagesRaw
      .map((img) => {
        const url = resolveProductImageUrl(img.cloudinaryPublicId);
        if (!url) return null;
        return {
          id: img.id,
          optionValueId: img.optionValueId,
          url,
          altText: img.altText || row.name,
          width: img.width,
          height: img.height,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const optionIds = optionsRaw.map((opt) => opt.id);
    const allOptionValues =
      optionIds.length > 0
        ? await db
            .select()
            .from(productOptionValues)
            .where(inArray(productOptionValues.optionId, optionIds))
            .orderBy(asc(productOptionValues.sortOrder))
        : [];

    const valuesByOption = new Map<string, typeof allOptionValues>();
    for (const val of allOptionValues) {
      const list = valuesByOption.get(val.optionId);
      if (list) list.push(val);
      else valuesByOption.set(val.optionId, [val]);
    }

    const options = optionsRaw.map((opt) => ({
      id: opt.id,
      name: opt.name,
      inputType: opt.inputType,
      isRequired: opt.isRequired,
      values: (valuesByOption.get(opt.id) ?? []).map((v) => ({
        id: v.id,
        label: v.label,
        priceDeltaPaise: v.priceDeltaPaise,
        isAvailable: v.isAvailable,
      })),
    }));

    return {
      ...row,
      primaryImageUrl: images[0]?.url ?? null,
      primaryImageAlt: images[0]?.altText ?? row.name,
      images,
      options,
    };
  } catch {
    return null;
  }
}
