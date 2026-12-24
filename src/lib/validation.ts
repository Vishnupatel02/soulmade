import { z } from "zod";

/**
 * Accepts only safe https:// external URLs (rejects javascript:, data:, http:, etc.).
 * Used for Meesho listing URLs, Meesho shop URL, and courier tracking URLs.
 */
export function isSafeHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export const optionalHttpsUrlSchema = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || isSafeHttpsUrl(v), {
    message: "Please enter a valid https:// URL.",
  });

export const optionalEmailSchema = z
  .string()
  .trim()
  .max(254)
  .optional()
  .transform((v) => (v && v.length > 0 ? v.toLowerCase() : null))
  .refine((v) => v === null || z.string().email().safeParse(v).success, {
    message: "Please enter a valid email address.",
  });

export const requiredEmailSchema = z
  .string({ error: "Please enter your email address." })
  .trim()
  .min(1, "Please enter your email address.")
  .max(254, "Email address is too long.")
  .email("Please enter a valid email address.")
  .transform((v) => v.toLowerCase());

export function normalisePhone(raw: string): string {
  return raw.replace(/[^\d+]/g, "").trim();
}

export const phoneSchema = z
  .string()
  .trim()
  .transform(normalisePhone)
  .refine((v) => v.replace(/\D/g, "").length >= 10 && v.replace(/\D/g, "").length <= 15, {
    message: "Please enter a valid phone number (10 to 15 digits).",
  });

export const productEnquirySchema = z.object({
  productId: z.string().uuid().optional().nullable(),
  productName: z.string().trim().min(1).max(200),
  customerName: z.string().trim().min(2, "Please enter your name.").max(120),
  contactPhone: phoneSchema,
  contactEmail: optionalEmailSchema,
  topic: z.enum([
    "general",
    "price",
    "availability",
    "colours",
    "customisation",
    "delivery",
  ]),
  message: z
    .string()
    .trim()
    .min(5, "Please write a brief question (at least 5 characters).")
    .max(2000),
  website: z.string().max(200).optional(), // honeypot
});

export const customRequestSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  phone: phoneSchema,
  email: requiredEmailSchema,
  itemType: z.string().trim().min(2, "Please select or enter an item type.").max(100),
  description: z
    .string()
    .trim()
    .min(10, "Please share a few details about what you want made.")
    .max(3000),
  budgetRange: z.string().trim().max(100).optional().transform((v) => (v && v.length > 0 ? v : null)),
  neededBy: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null)),
  referenceImagePublicIds: z
    .array(
      z
        .string()
        .trim()
        .regex(
          /^(local-private|supabase-private):[a-zA-Z0-9._/-]+$/,
          "Invalid reference image identifier."
        )
        .max(240)
    )
    .max(5, "You can upload up to 5 reference photos.")
    .optional()
    .default([]),
  website: z.string().max(200).optional(), // honeypot
});

export const contactEnquirySchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your name.").max(120),
  contactPhone: phoneSchema,
  contactEmail: optionalEmailSchema,
  message: z
    .string()
    .trim()
    .min(5, "Please enter your message.")
    .max(2000),
  website: z.string().max(200).optional(),
});

export const checkoutSchema = z.object({
  contactName: z.string().trim().min(2, "Please enter your full name.").max(120),
  contactPhone: phoneSchema,
  contactEmail: requiredEmailSchema,
  line1: z.string().trim().min(4, "Please enter your street address.").max(200),
  line2: z.string().trim().max(200).optional().transform((v) => (v && v.length > 0 ? v : undefined)),
  city: z.string().trim().min(2, "Please enter your city.").max(100),
  state: z.string().trim().min(2, "Please enter your state.").max(100),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter a valid 6-digit pincode."),
  country: z.string().trim().min(2).max(60).default("India"),
  orderNote: z.string().trim().max(1000).optional().transform((v) => (v && v.length > 0 ? v : null)),
  deliveryMethod: z.enum(["courier", "local_pickup"]).default("courier"),
  paymentMethod: z.enum(["upi_manual", "cod"]).default("upi_manual"),
  upiApp: z.enum(["gpay", "phonepe", "paytm", "bhim", "any"]).optional(),
});

export const orderTrackingSchema = z.object({
  orderNumber: z.string().trim().min(4, "Enter your order number.").max(40),
  contact: z.string().trim().min(5, "Enter the phone or email used on the order.").max(254),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(200),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(180),
  slug: z.string().trim().min(2).max(200).optional(),
  categoryId: z.string().uuid("Select a valid category."),
  shortDescription: z.string().trim().max(300).optional().transform((v) => v || null),
  description: z.string().trim().max(5000).optional().transform((v) => v || null),
  materials: z.string().trim().max(1500).optional().transform((v) => v || null),
  tags: z.string().trim().max(500).optional().transform((v) => v || null),
  priceRupees: z.coerce
    .number()
    .finite()
    .min(0, "Price cannot be negative.")
    .max(500000),
  compareAtPriceRupees: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? Number(v) : null))
    .refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v <= 500000), {
      message: "Enter a valid compare-at price.",
    }),
  availability: z.enum(["in_stock", "made_to_order", "sold_out"]),
  stockQuantity: z.coerce.number().int().min(0).max(100000).default(0),
  leadTimeDays: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? Number(v) : null))
    .refine((v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 365), {
      message: "Enter a whole number of days.",
    }),
  maxPerOrder: z.coerce.number().int().min(1).max(100).default(10),
  isCustomisable: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  meeshoUrl: optionalHttpsUrlSchema,
  meeshoEnabled: z.boolean().default(false),
  meeshoStatus: z
    .enum(["not_listed", "listed", "out_of_stock", "paused"])
    .default("not_listed"),
  status: z.enum(["draft", "published"]).default("draft"),
});

export type MeeshoListingStatus = "not_listed" | "listed" | "out_of_stock" | "paused";

/**
 * Strict gate deciding whether to render the "Buy on Meesho" customer option.
 * Never shows a Meesho purchase button when disabled, not listed, missing, or invalid URL.
 */
export function canShowBuyOnMeesho(product: {
  meeshoEnabled: boolean;
  meeshoStatus: MeeshoListingStatus;
  meeshoUrl: string | null | undefined;
}): boolean {
  return (
    product.meeshoEnabled === true &&
    product.meeshoStatus === "listed" &&
    typeof product.meeshoUrl === "string" &&
    product.meeshoUrl.trim().length > 0 &&
    isSafeHttpsUrl(product.meeshoUrl)
  );
}

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(100),
  slug: z.string().trim().max(120).optional(),
  description: z.string().trim().max(400).optional().transform((v) => v || null),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
});

export const siteSettingsSchema = z.object({
  storeName: z.string().trim().max(120).optional().transform((v) => v || null),
  contactEmail: optionalEmailSchema,
  contactPhone: z.string().trim().max(30).optional().transform((v) => (v ? normalisePhone(v) : null)),
  whatsappNumber: z.string().trim().max(30).optional().transform((v) => (v ? normalisePhone(v) : null)),
  shippingFlatRupees: z.coerce.number().finite().min(0).max(50000).default(0),
  freeShippingThresholdRupees: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? Number(v) : null))
    .refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v <= 500000), {
      message: "Enter a valid threshold amount.",
    }),
  localPickupEnabled: z.boolean().default(false),
  codEnabled: z.boolean().default(false),
  defaultLeadTimeDays: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? Number(v) : null))
    .refine((v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 365), {
      message: "Enter a whole number of days.",
    }),
  announcement: z.string().trim().max(300).optional().transform((v) => v || null),
  businessAddress: z.string().trim().max(600).optional().transform((v) => v || null),
  gstNumber: z.string().trim().max(30).optional().transform((v) => v || null),
  upiId: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine(
      (v) => v === null || /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(v),
      { message: "Please enter a valid UPI ID (for example: name@upi)." }
    ),
  upiPayeeName: z.string().trim().max(120).optional().transform((v) => v || null),
  meeshoShopUrl: optionalHttpsUrlSchema,
  meeshoSectionEnabled: z.boolean().default(false),
});

/**
 * Formats a WhatsApp wa.me link only when a real number with >= 10 digits exists.
 */
export function buildWhatsAppUrl(
  whatsappNumber: string | null | undefined,
  prefillText: string
): string | null {
  if (!whatsappNumber) return null;
  const digits = whatsappNumber.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${formatted}?text=${encodeURIComponent(prefillText)}`;
}
