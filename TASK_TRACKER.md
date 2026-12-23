# TASK_TRACKER

Last updated: 2026-12-23
Current phase: Phases 3 to 6 code-complete for local development and verified by typecheck, lint, unit tests (16/16), and production build (32 routes). Live DB migration, real owner content, and payment/email/Cloudinary credentials remain pending.

Status values: TODO, IN PROGRESS, BLOCKED (waiting on owner answer), DONE (verified only).

## Phase 1: Workspace inspection and requirements discovery

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P1-01 | Inspect workspace folder for existing files and config | DONE | `D:\handmade website` is empty, no git repo |
| P1-02 | Check installed dev environment (Node, npm, git) | DONE | Node v24.14.0, npm 11.9.0, git 2.51.1.windows.1, Python 3.12.10 |
| P1-03 | Capture business requirements from the brief | DONE | PROJECT_REQUIREMENTS.md |
| P1-04 | Identify customer-facing and admin functionality and priorities | DONE | PROJECT_REQUIREMENTS.md sections 2 to 4 |
| P1-05 | Collect open questions for the business owner | DONE | PROJECT_REQUIREMENTS.md section 5 |
| P1-06 | Receive owner answers to open questions | BLOCKED | Awaiting sister's input |

## Phase 2: Architecture and technology decisions

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P2-01 | Evaluate architecture concepts and choose style | DONE | ARCHITECTURE.md |
| P2-02 | Choose and justify technology stack | DONE | TECH_STACK.md, pending version verification in Phase 3 |
| P2-03 | Draft design system and exclusions | DONE | DESIGN_SYSTEM.md |
| P2-04 | Draft database schema | DONE | DATABASE_SCHEMA.md |
| P2-05 | Draft security policy | DONE | SECURITY.md |
| P2-06 | Owner confirms hosting option (managed vs VPS) and payment approach | BLOCKED | Needed before Phase 7, not before Phase 3 |
| P2-07 | Owner confirms stack constraints (for example no preference for another framework) | BLOCKED | |

## Phase 3: Project foundation and design system

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P3-01 | Verify Node, npm, git versions and record in CHANGELOG | DONE | Recorded in CHANGELOG.md 2026-12-23 Phase 3 entry |
| P3-02 | Initialise git repository, add .gitignore and README | DONE | Initialised on main, baseline docs commit 152936f |
| P3-03 | Scaffold Next.js with TypeScript strict, Tailwind, ESLint | DONE | Next.js 16.5.3, React 19.3.1, Tailwind 4.3.3, ESLint 10, @types/node ^24 |
| P3-04 | Configure design tokens and self hosted fonts (Fraunces, Atkinson Hyperlegible) | DONE | src/app/globals.css and src/app/layout.tsx |
| P3-05 | Build component primitives listed in DESIGN_SYSTEM.md section 10 | DONE | Button, LinkButton, StitchDivider, Price, StockBadge, TextField, TextArea, SelectField, QuantityStepper, StatusPill (product card/gallery/toast/dialog arrive with Phase 4 data) |
| P3-06 | Configure environment validation and .env.example | DONE | src/lib/env.ts and .env.example |
| P3-07 | Configure Drizzle, create schema and first migration, local database | IN PROGRESS | Schema (18 tables) and migration 0000_aromatic_thunderball.sql generated; applying to live Neon/PostgreSQL pending DATABASE_URL |
| P3-08 | Seed script with categories only and one clearly marked sample product for layout testing, never shown as real | DONE | src/db/seed.ts seeds only the 6 confirmed categories (idempotent, no fabricated products per D-005) |
| P3-09 | Layout shell: header, footer, mobile menu, legal page placeholders | DONE | SiteHeader, SiteFooter, PolicyPage, homepage, /shop, /category/[slug], /cart, /custom-order, /track, /contact, /about, /shipping, /returns, /terms, /privacy, not-found |
| P3-10 | Photo shooting guide document for the maker | DONE | PHOTO_SHOOTING_GUIDE.md |

## Phase 4: Customer-facing website

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P4-01 | Homepage | DONE | Hero, category strip, featured products, optional Meesho section, custom CTA, maker note |
| P4-02 | Catalogue with category filter, search, sort | DONE | /shop GET filter form and dynamic /category/[slug] |
| P4-03 | Product detail with gallery, options, availability | DONE | /product/[slug] with gallery, variant options, Ask the Seller, optional Meesho link |
| P4-04 | Cart | DONE | Server-backed httpOnly cookie cart with qty update and remove |
| P4-05 | Checkout and order confirmation | DONE | /checkout with server-side price/stock validation + /order/[orderNumber]/confirmation |
| P4-06 | Order tracking | DONE | /track rate-limited lookup by order number + phone/email |
| P4-07 | Custom order request form | DONE | /custom-order with honeypot and rate limiting |
| P4-08 | Contact and static legal pages with real owner content | IN PROGRESS | /contact live enquiry form implemented; real contact details & policy text pending owner answers |
| P4-09 | Responsive and accessibility checks | DONE | Mobile menu, >= 44px touch targets, marigold focus rings, semantic forms, prefers-reduced-motion |

## Phase 5: Business administration

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P5-01 | Admin authentication, sessions, rate limit | DONE | scrypt + timingSafeEqual, httpOnly hashed DB sessions, lockout, scripts/create-admin.ts |
| P5-02 | Dashboard | DONE | Live DB counts, paid revenue, recent orders |
| P5-03 | Product and category management with image upload | DONE | Full CRUD, archive/delete confirm, variant options, Meesho URL, /api/admin/upload (JPG/PNG/WebP magic-byte checked) |
| P5-04 | Inventory management | DONE | /admin/inventory live stock adjustments |
| P5-05 | Order management and status history | DONE | /admin/orders and /admin/orders/[id] state machine transitions + tracking info |
| P5-06 | Custom request handling | DONE | /admin/custom-requests and /admin/enquiries (product enquiries) |
| P5-07 | Customers list | TODO | Customers table active and populated on checkout; dedicated list view optional later |
| P5-08 | Reports | IN PROGRESS | Live summary metrics & paid revenue shown on /admin dashboard |
| P5-09 | Audit log | DONE | Written on login, product, category, inventory, order, enquiry, custom request, and settings mutations |

## Phase 6: Payment integration and notifications

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P6-01 | Owner KYC and Razorpay account (owner action) | BLOCKED | |
| P6-02 | Hosted checkout creation and return verification | DONE | src/lib/payments/razorpay.ts and POST /api/payments/razorpay/verify (disabled until keys set) |
| P6-03 | Webhook handler with signature and idempotency | DONE | POST /api/webhooks/razorpay |
| P6-04 | Notification outbox and email templates | DONE | src/lib/notifications.ts (Resend REST API, safely pending when unconfigured) |
| P6-05 | Manual UPI payment confirmation flow | DONE | Default checkout mode awaiting payment; owner marks paid in /admin/orders/[id] |

## Phase 7: Security, testing, performance, deployment

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P7-01 | Unit and end to end tests | TODO | |
| P7-02 | OWASP checklist and dependency audit | TODO | |
| P7-03 | Performance budget and image check | TODO | |
| P7-04 | Production deployment, domain, HTTPS | TODO | |
| P7-05 | Backup and test restore | TODO | |
| P7-06 | Monitoring and alerts | TODO | |
| P7-07 | Launch checklist and owner handover guide | TODO | |

## Outstanding issues

- `DATABASE_URL` not yet provisioned (no local Docker or `psql` installed). Create a free Neon Postgres project, set `DATABASE_URL` in `.env.local`, then run `npm run db:migrate` and `npm run db:seed`.
- Peer-dependency warning from `eslint-config-next@16.5.3` (transitive `eslint-plugin-*` packages declare `eslint` up to `^9`, while scaffold uses `eslint@^10`). Lint passes cleanly with zero errors.
- Requested skill `nextlevelbuilder/ui-ux-pro-max-skill` is still not installed locally.
- All business facts beyond product categories are unconfirmed (see PROJECT_REQUIREMENTS.md section 5).
- No real product photos yet. Layout uses honest placeholder mats and does not depend on stock imagery.

## Next step

Provide a Neon `DATABASE_URL` (to run `db:migrate` and `db:seed`) and/or owner answers from `PROJECT_REQUIREMENTS.md` section 5, then proceed to Phase 4 (`P4-01` to `P4-07`: database-backed catalogue, product detail, cart, checkout, tracking, custom request form).
