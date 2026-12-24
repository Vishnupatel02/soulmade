import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  bigserial,
  date,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/* -------------------------------------------------------------------------- */
/*  Catalog: categories, products, images, customisation options              */
/* -------------------------------------------------------------------------- */

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    shortDescription: text("short_description"),
    description: text("description"),
    materials: text("materials"),
    tags: text("tags"),
    pricePaise: integer("price_paise").notNull(),
    compareAtPricePaise: integer("compare_at_price_paise"),
    availability: text("availability")
      .notNull()
      .$type<"in_stock" | "made_to_order" | "sold_out">(),
    stockQuantity: integer("stock_quantity").notNull().default(0),
    leadTimeDays: integer("lead_time_days"),
    maxPerOrder: integer("max_per_order").notNull().default(10),
    isCustomisable: boolean("is_customisable").notNull().default(false),
    isFeatured: boolean("is_featured").notNull().default(false),
    meeshoUrl: text("meesho_url"),
    meeshoEnabled: boolean("meesho_enabled").notNull().default(false),
    meeshoStatus: text("meesho_status")
      .notNull()
      .default("not_listed")
      .$type<"not_listed" | "listed" | "out_of_stock" | "paused">(),
    status: text("status")
      .notNull()
      .default("draft")
      .$type<"draft" | "published">(),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("products_status_archived_idx").on(table.status, table.archivedAt),
    index("products_category_idx").on(table.categoryId),
    index("products_featured_idx").on(table.isFeatured),
    check("products_price_non_negative", sql`${table.pricePaise} >= 0`),
    check(
      "products_compare_price_valid",
      sql`${table.compareAtPricePaise} is null or ${table.compareAtPricePaise} > ${table.pricePaise}`
    ),
    check("products_stock_non_negative", sql`${table.stockQuantity} >= 0`),
    check(
      "products_lead_time_non_negative",
      sql`${table.leadTimeDays} is null or ${table.leadTimeDays} >= 0`
    ),
    check(
      "products_availability_valid",
      sql`${table.availability} in ('in_stock', 'made_to_order', 'sold_out')`
    ),
    check(
      "products_status_valid",
      sql`${table.status} in ('draft', 'published')`
    ),
    check(
      "products_meesho_status_valid",
      sql`${table.meeshoStatus} in ('not_listed', 'listed', 'out_of_stock', 'paused')`
    ),
  ]
);

export const productImages = pgTable(
  "product_images",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    optionValueId: uuid("option_value_id").references(
      () => productOptionValues.id,
      { onDelete: "set null" }
    ),
    cloudinaryPublicId: text("cloudinary_public_id").notNull(),
    altText: text("alt_text").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    width: integer("width"),
    height: integer("height"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("product_images_product_idx").on(table.productId),
    index("product_images_option_value_idx").on(table.optionValueId),
  ]
);

export const productOptions = pgTable(
  "product_options",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    inputType: text("input_type")
      .notNull()
      .default("radio")
      .$type<"select" | "radio">(),
    isRequired: boolean("is_required").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [
    index("product_options_product_idx").on(table.productId),
    check(
      "product_options_input_type_valid",
      sql`${table.inputType} in ('select', 'radio')`
    ),
  ]
);

export const productOptionValues = pgTable(
  "product_option_values",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    optionId: uuid("option_id")
      .notNull()
      .references(() => productOptions.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    priceDeltaPaise: integer("price_delta_paise").notNull().default(0),
    isAvailable: boolean("is_available").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("product_option_values_option_idx").on(table.optionId)]
);

/* -------------------------------------------------------------------------- */
/*  Customers & Carts                                                         */
/* -------------------------------------------------------------------------- */

export interface AddressSnapshot {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    defaultAddress: jsonb("default_address").$type<AddressSnapshot>(),
    marketingConsent: boolean("marketing_consent").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("customers_phone_unique_idx").on(table.phone)]
);

export const carts = pgTable("carts", {
  id: uuid("id").defaultRandom().primaryKey(),
  token: text("token").notNull().unique(),
  customerId: uuid("customer_id").references(() => customers.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export interface SelectedOptionSnapshot {
  optionName: string;
  valueLabel: string;
  priceDeltaPaise: number;
}

export const cartItems = pgTable(
  "cart_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    cartId: uuid("cart_id")
      .notNull()
      .references(() => carts.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull(),
    selectedOptions: jsonb("selected_options")
      .$type<SelectedOptionSnapshot[]>()
      .default([]),
    unitPriceSnapshotPaise: integer("unit_price_snapshot_paise").notNull(),
  },
  (table) => [
    index("cart_items_cart_idx").on(table.cartId),
    check("cart_items_qty_positive", sql`${table.quantity} > 0`),
  ]
);

/* -------------------------------------------------------------------------- */
/*  Orders, History, Payments (no card data columns ever)                     */
/* -------------------------------------------------------------------------- */

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    customerId: uuid("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),
    contactName: text("contact_name").notNull(),
    contactPhone: text("contact_phone").notNull(),
    contactEmail: text("contact_email"),
    shippingAddress: jsonb("shipping_address")
      .$type<AddressSnapshot>()
      .notNull(),
    orderNote: text("order_note"),
    status: text("status")
      .notNull()
      .$type<
        | "pending_payment"
        | "cod_pending"
        | "paid"
        | "processing"
        | "packed"
        | "shipped"
        | "delivered"
        | "cancelled"
        | "refunded"
      >(),
    paymentMethod: text("payment_method")
      .notNull()
      .$type<"razorpay" | "upi_manual" | "cod">(),
    paymentStatus: text("payment_status")
      .notNull()
      .$type<"unpaid" | "paid" | "refunded" | "partially_refunded">(),
    subtotalPaise: integer("subtotal_paise").notNull(),
    shippingPaise: integer("shipping_paise").notNull(),
    discountPaise: integer("discount_paise").notNull().default(0),
    totalPaise: integer("total_paise").notNull(),
    currency: text("currency").notNull().default("INR"),
    deliveryMethod: text("delivery_method"),
    upiApp: text("upi_app"),
    upiReference: text("upi_reference"),
    trackingNumber: text("tracking_number"),
    trackingUrl: text("tracking_url"),
    placedAt: timestamp("placed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("orders_status_idx").on(table.status),
    index("orders_placed_at_idx").on(table.placedAt),
    check(
      "orders_payment_method_valid",
      sql`${table.paymentMethod} in ('razorpay', 'upi_manual', 'cod')`
    ),
    check(
      "orders_payment_status_valid",
      sql`${table.paymentStatus} in ('unpaid', 'paid', 'refunded', 'partially_refunded')`
    ),
  ]
);

export const orderItems = pgTable(
  "order_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => products.id, {
      onDelete: "restrict",
    }),
    productName: text("product_name").notNull(),
    productSlug: text("product_slug"),
    imagePublicId: text("image_public_id"),
    unitPricePaise: integer("unit_price_paise").notNull(),
    quantity: integer("quantity").notNull(),
    lineTotalPaise: integer("line_total_paise").notNull(),
    customisation: jsonb("customisation").$type<SelectedOptionSnapshot[]>(),
  },
  (table) => [
    index("order_items_order_idx").on(table.orderId),
    check("order_items_qty_positive", sql`${table.quantity} > 0`),
  ]
);

export const orderStatusHistory = pgTable(
  "order_status_history",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    fromStatus: text("from_status"),
    toStatus: text("to_status").notNull(),
    note: text("note"),
    changedBy: text("changed_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("order_status_history_order_idx").on(table.orderId)]
);

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "restrict" }),
  provider: text("provider").notNull().default("razorpay"),
  providerOrderId: text("provider_order_id"),
  providerPaymentId: text("provider_payment_id"),
  providerSignatureVerified: boolean("provider_signature_verified")
    .notNull()
    .default(false),
  amountPaise: integer("amount_paise").notNull(),
  currency: text("currency").notNull().default("INR"),
  status: text("status")
    .notNull()
    .$type<"created" | "authorized" | "captured" | "failed" | "refunded">(),
  rawEventId: text("raw_event_id").unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export interface PaymentAttemptLineSnapshot {
  productId: string;
  productName: string;
  productSlug: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
  availability: "in_stock" | "made_to_order" | "sold_out";
  selectedOptions: SelectedOptionSnapshot[];
}

/**
 * Temporary checkout record for UPI payments.
 * No confirmed `orders` row is created and no stock is committed until the owner
 * verifies the received payment in /admin/orders.
 */
export const paymentAttempts = pgTable(
  "payment_attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    attemptReference: text("attempt_reference").notNull().unique(),
    status: text("status")
      .notNull()
      .default("pending_verification")
      .$type<"pending_verification" | "confirmed" | "rejected" | "expired">(),
    contactName: text("contact_name").notNull(),
    contactPhone: text("contact_phone").notNull(),
    contactEmail: text("contact_email"),
    shippingAddress: jsonb("shipping_address")
      .$type<AddressSnapshot>()
      .notNull(),
    orderNote: text("order_note"),
    deliveryMethod: text("delivery_method").notNull().default("courier"),
    upiApp: text("upi_app").notNull().default("any"),
    upiReference: text("upi_reference"),
    items: jsonb("items").$type<PaymentAttemptLineSnapshot[]>().notNull(),
    subtotalPaise: integer("subtotal_paise").notNull(),
    shippingPaise: integer("shipping_paise").notNull(),
    totalPaise: integer("total_paise").notNull(),
    orderId: uuid("order_id").references(() => orders.id, {
      onDelete: "set null",
    }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("payment_attempts_status_idx").on(table.status),
    check(
      "payment_attempts_status_valid",
      sql`${table.status} in ('pending_verification', 'confirmed', 'rejected', 'expired')`
    ),
  ]
);

/* -------------------------------------------------------------------------- */
/*  Custom Requests                                                           */
/* -------------------------------------------------------------------------- */

export const customRequests = pgTable("custom_requests", {
  id: uuid("id").defaultRandom().primaryKey(),
  reference: text("reference").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  itemType: text("item_type"),
  description: text("description").notNull(),
  budgetRange: text("budget_range"),
  neededBy: date("needed_by"),
  referenceImagePublicIds: jsonb("reference_image_public_ids")
    .$type<string[]>()
    .default([]),
  status: text("status")
    .notNull()
    .default("new")
    .$type<
      "new" | "contacted" | "quoted" | "converted" | "declined" | "closed"
    >(),
  adminNotes: text("admin_notes"),
  orderId: uuid("order_id").references(() => orders.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* -------------------------------------------------------------------------- */
/*  Admin Auth, Sessions, Audit, Outbox, Site Settings                        */
/* -------------------------------------------------------------------------- */

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name"),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  failedLoginCount: integer("failed_login_count").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const adminSessions = pgTable(
  "admin_sessions",
  {
    id: text("id").primaryKey(),
    adminUserId: uuid("admin_user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipHash: text("ip_hash"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("admin_sessions_user_idx").on(table.adminUserId)]
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    adminUserId: uuid("admin_user_id").references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(),
    entityType: text("entity_type"),
    entityId: text("entity_id"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("audit_log_entity_idx").on(table.entityType, table.entityId),
    index("audit_log_created_idx").on(table.createdAt),
  ]
);

export const notificationOutbox = pgTable("notification_outbox", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  type: text("type")
    .notNull()
    .$type<
      | "order_received_owner"
      | "order_received_customer"
      | "order_status_customer"
      | "custom_request_owner"
    >(),
  toEmail: text("to_email").notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  status: text("status")
    .notNull()
    .default("pending")
    .$type<"pending" | "sent" | "failed">(),
  attempts: integer("attempts").notNull().default(0),
  lastError: text("last_error"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  sentAt: timestamp("sent_at", { withTimezone: true }),
});

export const productEnquiries = pgTable(
  "product_enquiries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reference: text("reference").notNull().unique(),
    productId: uuid("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    productName: text("product_name").notNull(),
    customerName: text("customer_name").notNull(),
    contactPhone: text("contact_phone").notNull(),
    contactEmail: text("contact_email"),
    topic: text("topic")
      .notNull()
      .default("general")
      .$type<
        | "general"
        | "price"
        | "availability"
        | "colours"
        | "customisation"
        | "delivery"
      >(),
    message: text("message").notNull(),
    status: text("status")
      .notNull()
      .default("new")
      .$type<"new" | "replied" | "closed">(),
    adminNotes: text("admin_notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("product_enquiries_status_idx").on(table.status),
    index("product_enquiries_product_idx").on(table.productId),
    check(
      "product_enquiries_status_valid",
      sql`${table.status} in ('new', 'replied', 'closed')`
    ),
  ]
);

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  storeName: text("store_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  whatsappNumber: text("whatsapp_number"),
  shippingFlatPaise: integer("shipping_flat_paise").notNull().default(0),
  freeShippingThresholdPaise: integer("free_shipping_threshold_paise"),
  localPickupEnabled: boolean("local_pickup_enabled").notNull().default(false),
  codEnabled: boolean("cod_enabled").notNull().default(false),
  defaultLeadTimeDays: integer("default_lead_time_days"),
  announcement: text("announcement"),
  businessAddress: text("business_address"),
  gstNumber: text("gst_number"),
  upiId: text("upi_id"),
  upiPayeeName: text("upi_payee_name"),
  meeshoShopUrl: text("meesho_shop_url"),
  meeshoSectionEnabled: boolean("meesho_section_enabled")
    .notNull()
    .default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
