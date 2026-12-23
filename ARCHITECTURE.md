# ARCHITECTURE

Last updated: 2026-12-23
Status: proposed in Phase 2, not yet implemented

## 1. Architectural style

A single deployable web application (modular monolith) with an internal PostgreSQL database, one object/image storage service and one hosted payment provider.

```
                 Internet (mobile first customers, admin browser)
                                   |
                        [ CDN / edge of host ]
                                   |
                 +-----------------+------------------+
                 |      Next.js application           |
                 |  (server rendered storefront,      |
                 |   /admin back office,              |
                 |   route handlers, server actions)  |
                 |                                    |
                 |  modules: catalog | cart | orders  |
                 |  inventory | custom-requests |     |
                 |  admin | auth | payments | notify  |
                 +-----+--------------+-------+-------+
                       |              |       |
               parameterised    signed API   HTTPS
                       |              |       |
               [ PostgreSQL ]   [ Cloudinary ] [ Razorpay hosted checkout ]
                (Neon)           (images)       + webhook back to app
```

Why not microservices: one team, one operator, low traffic, a single transactional boundary for order and stock. Splitting into services would add network failures, deployment overhead and cost with no benefit. The modules are kept as separate folders with clear interfaces so a module could be extracted later only if a real need appears (for example a separate image worker).

## 2. Evaluation of the requested architecture concepts

| Concept | Decision | Reason |
|---------|----------|--------|
| Monolithic architecture | Use, modular monolith | See section 1 |
| Microservices | Do not use | No scaling or team boundary justifies it |
| Load balancing | Not managed directly | Provided by the hosting platform if needed. A single instance is enough at launch |
| CDN | Use | Static assets and images served from edge by the host and Cloudinary |
| Caching | Use at application level | Next.js full route cache and revalidation for catalogue and product pages, tag based invalidation when admin edits a product. No separate Redis cache needed |
| API gateway | Do not use | The Next.js app is the only public entry point |
| Database sharding | Do not use | One database holds all data comfortably for years at this scale |
| Database replication | Not managed directly | Neon handles storage durability. Read replicas only if analytics queries slow the primary, unlikely below tens of thousands of orders |
| Database partitioning | Do not use now | Indexes are enough. Partition `orders` by month only if it exceeds millions of rows |
| Message queues | Do not use now | Email and notifications are sent after the order transaction commits via a small outbox table processed in request or a scheduled job. A queue is added only when volume makes synchronous sending unreliable |
| Rate limiting | Use | On login, checkout, contact and custom request endpoints. Upstash or Postgres backed |
| Consistent hashing | Not applicable | No distributed cache or shard ring |
| CAP theorem | Acknowledged | One primary database: during a network partition we favour consistency and correctness of orders and stock over availability. The site may briefly show an error or read only state rather than oversell |
| Horizontal scaling | Supported but not enabled | App is stateless (sessions in database, cart in cookie or database, images external). Can run multiple instances later |
| Vertical scaling | Use first | Increase host plan or Neon compute before adding instances |
| Fault tolerance | Use pragmatically | Health check endpoint, graceful error pages, database connection retry, payment webhook idempotency, automated backups |
| Circuit breaker | Limited | Only around the payment provider and email API: short timeout, bounded retry, order still saved as awaiting payment if provider is down |
| Event-driven architecture | Do not use now | Domain events are simple internal function calls and audit records inside the monolith |

## 3. Application module boundaries

Each module owns its tables and exposes functions. Route handlers and server actions call module functions; they never contain SQL directly.

- `catalog`: products, categories, images, public listing and search
- `cart`: cart contents, price calculation, stock check
- `orders`: order creation (transactional), status transitions, tracking lookup
- `inventory`: stock levels, decrement on order, restock, low stock query
- `custom-requests`: custom order enquiry form and admin handling
- `payments`: Razorpay order creation, signature verification, webhook processing
- `notifications`: email templates and outbox processing
- `admin`: dashboard, product, order, customer management
- `auth`: admin login, session, password change, audit log

## 4. Key flows

### 4.1 Browsing

Server rendered catalogue and product pages, cached by tag (`product:{id}`, `category:{slug}`, `catalog`). Admin product edits call `revalidateTag` so pages refresh without redeploy. Images served from Cloudinary with responsive widths.

### 4.2 Checkout

1. Customer submits checkout form. Server action validates input with Zod, recalculates every price from database (never trusts client prices), checks stock.
2. In one database transaction: create `order` with status `pending_payment` or `cod_pending` (if enabled), create `order_items` with a snapshot of title, price and customisation, decrement stock for made-to-stock items inside a conditional update, write status history, write notification outbox rows.
3. If online payment is enabled: create Razorpay order, redirect to hosted checkout.
4. Razorpay returns to a return URL. Server verifies the HMAC signature. Webhook `payment.captured` is also verified and processed idempotently by provider payment id. Order moves to `paid` then `processing`.
5. If payment fails or is abandoned, order stays `pending_payment` and stock is released by a scheduled cleanup after a defined window.

### 4.3 Order status

Fixed state machine with allowed transitions, each transition recorded in `order_status_history` with timestamp, actor and optional note.

`pending_payment` -> `paid` or `cancelled`
`paid` -> `processing` -> `packed` -> `shipped` -> `delivered`
`processing` or `packed` -> `cancelled` (with restock)
Any state -> `refunded` (manual, recorded with note)

### 4.4 Tracking

Customer enters order number and phone or email. Server compares normalised values. Only minimal data returned (status, items, dates). Rate limited to prevent enumeration.

### 4.5 Admin

All `/admin` routes require an authenticated admin session checked in server layout and in every server action (defence in depth). No admin API is exposed without the session check.

## 5. Proposed project structure

```
handmade website/
├── PROJECT_CONTEXT.md
├── PROJECT_REQUIREMENTS.md
├── TECH_STACK.md
├── ARCHITECTURE.md
├── DESIGN_SYSTEM.md
├── DATABASE_SCHEMA.md
├── SECURITY.md
├── TASK_TRACKER.md
├── CHANGELOG.md
├── .env.example
├── .gitignore
├── package.json
├── next.config.ts
├── tsconfig.json
├── drizzle.config.ts
├── src/
│   ├── app/
│   │   ├── (storefront)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                 homepage
│   │   │   ├── shop/page.tsx            catalogue
│   │   │   ├── category/[slug]/page.tsx
│   │   │   ├── product/[slug]/page.tsx
│   │   │   ├── cart/page.tsx
│   │   │   ├── checkout/page.tsx
│   │   │   ├── order/[orderNumber]/confirmation/page.tsx
│   │   │   ├── track/page.tsx
│   │   │   ├── custom-order/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   └── (legal)/terms, privacy, shipping, returns, about
│   │   ├── admin/
│   │   │   ├── layout.tsx               session guard
│   │   │   ├── page.tsx                 dashboard
│   │   │   ├── login/page.tsx
│   │   │   ├── products/...             list, new, [id]/edit
│   │   │   ├── categories/...
│   │   │   ├── orders/...               list, [id]
│   │   │   ├── custom-requests/...
│   │   │   ├── customers/...
│   │   │   └── reports/page.tsx
│   │   ├── api/
│   │   │   ├── webhooks/razorpay/route.ts
│   │   │   └── health/route.ts
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   └── error.tsx
│   ├── modules/                          domain logic, see section 3
│   │   ├── catalog/
│   │   ├── cart/
│   │   ├── orders/
│   │   ├── inventory/
│   │   ├── custom-requests/
│   │   ├── payments/
│   │   ├── notifications/
│   │   ├── admin/
│   │   └── auth/
│   ├── db/
│   │   ├── schema/                       Drizzle tables
│   │   ├── client.ts
│   │   ├── seed.ts
│   │   └── migrations/
│   ├── components/                       shared UI primitives
│   ├── lib/                              env validation, money, slug, rate limit, logger
│   └── styles/
├── public/                               fonts, static assets, favicon
├── scripts/                              admin creation, backup helpers
└── tests/
    ├── unit/
    └── e2e/
```

## 6. Deployment topology

Two supported options. The owner chooses before Phase 7.

Option A, managed (recommended for a non-technical owner):
- App on Vercel Pro (commercial plan). Preview deployments per branch, automatic HTTPS and CDN.
- Neon Postgres in the closest region. Cloudinary, Resend, Upstash.
- Backups: Neon automated backups and point in time restore on its plan. Plus a weekly `pg_dump` to a separate storage location using a GitHub Actions scheduled job.

Option B, low cost VPS:
- One small VPS (2 GB RAM is enough) running Docker with the Next.js container behind Caddy for automatic TLS.
- Neon Postgres still managed, or Postgres on the VPS with daily `pg_dump` to offsite storage.
- More operations work: OS updates, monitoring, restarts. Only choose if the USD 20 per month matters.

Both options keep the same application code. No code change depends on the host.

## 7. Reliability and observability

- Structured JSON logs with request id, no personal data in logs.
- Error tracking with Sentry free tier (optional).
- `/api/health` checks app and database connectivity.
- Uptime check from a free external monitor once live.
- Database backups verified by a test restore before launch.

## 8. Scaling path (only when measured need appears)

1. Raise host plan and Neon compute (vertical).
2. Add read replicas or a caching layer for catalogue if read load grows.
3. Move email and image processing to background workers and a queue if response times suffer.
4. Partition orders by period if table size becomes a problem.
5. Extract a module into its own service only if it needs independent scaling or a different runtime.
