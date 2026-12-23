# DATABASE_SCHEMA

Last updated: 2026-12-23
Status: proposed in Phase 2, not yet migrated

Engine: PostgreSQL. Access through Drizzle ORM with migrations in `src/db/migrations`.
Conventions: snake_case tables and columns, `id` as UUID v7 or serial bigint. UUID is used for `orders` and `custom_requests` so public URLs cannot be enumerated. All timestamps `timestamptz`. Money stored as integer minor units (`price_paise` for INR) and never as floating point. Soft delete via `archived_at` for products and categories; orders are never hard deleted.

## 1. Entity overview

```
categories 1--* products 1--* product_images
products 1--* product_options 1--* product_option_values
products 1--* product_variants (optional, only when a product has priced combinations)
carts 1--* cart_items *--1 products
customers 1--* orders 1--* order_items
orders 1--* order_status_history
orders 1--1 payments (provider references only)
custom_requests (standalone, optional link to resulting order)
admin_users 1--* admin_sessions
admin_users 1--* audit_log
notification_outbox
site_settings (single row key value for shipping, lead time, contact)
rate_limit_buckets (optional if Postgres backed limiter)
```

## 2. Tables

### categories
| Column | Type | Notes |
|--------|------|-------|
| id | uuid pk | |
| name | text not null | e.g. Flower bouquets |
| slug | text not null unique | URL segment |
| description | text | optional short copy from owner |
| sort_order | integer not null default 0 | |
| archived_at | timestamptz | null means active |
| created_at, updated_at | timestamptz not null | |

### products
| Column | Type | Notes |
|--------|------|-------|
| id | uuid pk | |
| category_id | uuid not null references categories(id) | restrict delete, archive instead |
| name | text not null | |
| slug | text not null unique | generated from name, editable |
| short_description | text | shown on cards |
| description | text | rich text sanitised on render |
| materials | text | yarn, hook size, dimensions, care |
| price_paise | integer not null check (price_paise >= 0) | base price |
| compare_at_price_paise | integer check (null or > price_paise) | optional, only for real markdowns |
| availability | text not null check in ('in_stock','made_to_order','sold_out') | |
| stock_quantity | integer not null default 0 check (stock_quantity >= 0) | used when availability is in_stock; made_to_order uses lead time |
| lead_time_days | integer check (lead_time_days >= 0) | shown for made to order |
| max_per_order | integer not null default 10 | prevents accidental bulk orders |
| is_customisable | boolean not null default false | |
| is_featured | boolean not null default false | homepage selection |
| status | text not null check in ('draft','published') default 'draft' | |
| search_vector | tsvector generated | name, short_description, description |
| archived_at | timestamptz | |
| created_at, updated_at | timestamptz not null | |

Indexes: `status, archived_at`, `category_id`, `is_featured`, GIN on `search_vector`.

### product_images
| Column | Type | Notes |
|--------|------|-------|
| id | uuid pk | |
| product_id | uuid not null references products(id) on delete cascade | |
| cloudinary_public_id | text not null | source of truth for image |
| alt_text | text not null default '' | required before publish |
| sort_order | integer not null default 0 | |
| width, height | integer | for layout stability |
| created_at | timestamptz not null | |

### product_options and product_option_values
Customisation choices that change the price or are selectable, for example colour (no price change), size (small, medium, large with price deltas), gift wrap (adds a fixed amount).

`product_options`: id, product_id, name, input_type ('select' or 'radio'), is_required boolean, sort_order.
`product_option_values`: id, option_id, label, price_delta_paise integer not null default 0, is_available boolean default true, sort_order.

The chosen options are copied into `order_items.customisation` as JSON at order time so later edits to the product never change past orders.

### customers
| Column | Type | Notes |
|--------|------|-------|
| id | uuid pk | |
| name | text not null | |
| phone | text not null | normalised digits with country code |
| email | text | optional for guest checkout, required if email receipt requested |
| default_address | jsonb | line1, line2, city, state, pincode, country |
| marketing_consent | boolean not null default false | only true with explicit opt in |
| created_at, updated_at | timestamptz not null | |
| unique (phone) | | guest checkout matches returning customer by phone |

Customers are not login users in first release. No password stored.

### carts
Server backed cart so it survives device changes and allows abandoned cart awareness later.
`carts`: id uuid pk, token text unique not null (random, stored in httpOnly cookie), customer_id nullable, created_at, updated_at, expires_at.
`cart_items`: id uuid pk, cart_id references carts on delete cascade, product_id references products, quantity integer check (quantity > 0), selected_options jsonb, unit_price_snapshot_paise integer (informational only, price always recalculated from live data at checkout).

### orders
| Column | Type | Notes |
|--------|------|-------|
| id | uuid pk | |
| order_number | text not null unique | human readable, e.g. HM-2026-000123, generated from sequence |
| customer_id | uuid references customers(id) | |
| contact_name | text not null | snapshot |
| contact_phone | text not null | snapshot |
| contact_email | text | snapshot |
| shipping_address | jsonb not null | line1, line2, city, state, pincode, country |
| order_note | text | customer note |
| status | text not null | see state machine in ARCHITECTURE.md 4.3 |
| payment_method | text not null check in ('razorpay','upi_manual','cod') | |
| payment_status | text not null check in ('unpaid','paid','refunded','partially_refunded') | |
| subtotal_paise | integer not null | sum of line totals |
| shipping_paise | integer not null | |
| discount_paise | integer not null default 0 | manual or future coupons |
| total_paise | integer not null | |
| currency | text not null default 'INR' | |
| delivery_method | text | courier, local pickup, local delivery |
| tracking_number | text | courier tracking, optional |
| tracking_url | text | optional |
| placed_at | timestamptz not null default now() | |
| updated_at | timestamptz not null | |

Indexes: `status`, `placed_at desc`, `lower(contact_phone)`, `lower(contact_email)`.

### order_items
| Column | Type | Notes |
|--------|------|-------|
| id | uuid pk | |
| order_id | uuid not null references orders(id) on delete cascade | |
| product_id | uuid references products(id) | nullable if product later archived |
| product_name | text not null | snapshot |
| product_slug | text | snapshot |
| image_public_id | text | snapshot for order summary |
| unit_price_paise | integer not null | snapshot |
| quantity | integer not null check (quantity > 0) | |
| line_total_paise | integer not null | |
| customisation | jsonb | snapshot of chosen option labels and deltas |

### order_status_history
id, order_id references orders, from_status, to_status, note, changed_by (admin user id or 'system'), created_at. Append only.

### payments
id, order_id references orders, provider ('razorpay'), provider_order_id, provider_payment_id, provider_signature_verified boolean, amount_paise, currency, status ('created','authorized','captured','failed','refunded'), raw_event_id unique nullable (idempotency for webhooks), created_at, updated_at. No card data columns exist.

### custom_requests
id uuid pk, reference text unique (e.g. CR-2026-000045), name, phone, email nullable, item_type text, description text not null, budget_range text nullable, needed_by date nullable, reference_image_public_ids jsonb default '[]', status ('new','contacted','quoted','converted','declined','closed'), admin_notes text, order_id nullable references orders, created_at, updated_at.

### admin_users
id uuid pk, email citext unique not null, password_hash text not null, name text, is_active boolean default true, last_login_at, failed_login_count integer default 0, locked_until timestamptz nullable, password_changed_at, created_at, updated_at. No public signup path. Accounts created by script or by an existing admin.

### admin_sessions
id text pk (hashed session token), admin_user_id references admin_users on delete cascade, expires_at not null, ip_hash text, user_agent text, created_at. Expired sessions cleaned by scheduled job.

### audit_log
id bigserial pk, admin_user_id nullable, action text not null (e.g. product.created, order.status_changed, admin.login_failed), entity_type text, entity_id text, metadata jsonb (no passwords or full customer data), created_at. Index on (entity_type, entity_id) and created_at.

### notification_outbox
id bigserial pk, type text not null (order_received_owner, order_received_customer, order_status_customer, custom_request_owner), to_email text not null, payload jsonb not null, status ('pending','sent','failed'), attempts integer default 0, last_error text, created_at, sent_at. Processed after commit; retried with backoff.

### site_settings
Single row or key value: store_name, contact_email, contact_phone, whatsapp_number, shipping_flat_paise, free_shipping_threshold_paise nullable, local_pickup_enabled, cod_enabled, default_lead_time_days, announcement text nullable, business_address, gst_number nullable. All values are set by the owner, never hard coded in code.

## 3. Integrity rules enforced at database level

- `stock_quantity >= 0` check prevents overselling; decrement uses `update ... set stock_quantity = stock_quantity - $1 where id = $2 and stock_quantity >= $1` and checks rows affected.
- Order totals are computed server side in integer paise and stored; no client supplied totals are trusted.
- `order_number` and custom request `reference` come from PostgreSQL sequences.
- Foreign keys with restrict on products referenced by order items (archiving is preferred to deletion).
- All queries are parameterised through Drizzle; raw SQL uses placeholders only.

## 4. Backups and retention

- Automated daily backups by the database host, plus a weekly logical dump stored offsite.
- Customer personal data kept only as long as needed for orders, tax and legal obligations; retention period is confirmed with the owner and documented in the Privacy Policy. A deletion request process is described in SECURITY.md.
- Test restore performed before launch and recorded in CHANGELOG.md.
