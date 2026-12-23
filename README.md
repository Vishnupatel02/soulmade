# Handmade Crochet E-Commerce Storefront

A production e-commerce website and back office for handmade crochet and handcrafted products (flower bouquets, bags, chains and accessories, decorative flowers, home decorations, and made-to-order customised pieces).

## Project Documentation (Source of Truth)

Read these nine root-level documents before making changes:

1. [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) (business facts, settled decisions, workflow)
2. [PROJECT_REQUIREMENTS.md](./PROJECT_REQUIREMENTS.md) (functional and non-functional requirements, open owner questions)
3. [TECH_STACK.md](./TECH_STACK.md) (approved stack, licensing, cost summary)
4. [ARCHITECTURE.md](./ARCHITECTURE.md) (modular monolith design, flows, folder layout)
5. [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) ("The yarn label" aesthetic, tokens, strict exclusions)
6. [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) (PostgreSQL + Drizzle schema and integrity rules)
7. [SECURITY.md](./SECURITY.md) (threat controls, auth, validation, headers)
8. [TASK_TRACKER.md](./TASK_TRACKER.md) (phased progress and next task)
9. [CHANGELOG.md](./CHANGELOG.md) (verified change log)

## Stack

- Next.js (App Router) + React + TypeScript (strict)
- Tailwind CSS with custom design tokens (no generic UI kit)
- PostgreSQL (Neon) + Drizzle ORM
- Zod validation
- Vitest + Playwright

## Local Development

```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL and optional keys
npm run db:migrate           # apply migrations (19 tables)
npm run db:seed              # seed the 6 confirmed categories (no fake products)
```

Create the first admin account locally (no public registration exists):

```bash
$env:ADMIN_EMAIL="owner@example.com"
$env:ADMIN_PASSWORD="StrongPassword123!"
npx tsx scripts/create-admin.ts
```

Start the app:

```bash
npm run dev
```

- Storefront: `http://localhost:3000`
- Admin panel: `http://localhost:3000/admin` (redirects to `/admin/login`)

## Optional Credentials (`.env.local`)

- `DATABASE_URL`: Neon PostgreSQL connection string (required for saving products, carts, orders, enquiries, and admin login).
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` (default `product-images`): primary product image storage (server-side only; never expose service-role key to browser). Create a public-read bucket in Supabase Storage.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: optional fallback image storage. When neither Supabase nor Cloudinary is set, admin uploads fall back safely to local `public/uploads/` (JPG/PNG/WebP, max 8 MB, magic-byte checked, no SVG).
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`: India hosted checkout (UPI, cards, net banking) and webhook verification. Disabled for live transactions until configured; manual UPI confirmation works by default.
- `RESEND_API_KEY`, `EMAIL_FROM`, `ORDER_NOTIFICATION_EMAIL`: transactional email notifications. Safely skipped/queued when unconfigured.

## Meesho Sales Channel

- Configure the optional Meesho shop URL and homepage section toggle in `/admin/settings`.
- Add optional verified Meesho listing URLs per product in `/admin/products/[id]`.
- Only `https://` URLs are accepted. The website does not scrape Meesho or imply automatic inventory sync.

Available scripts:

- `npm run dev` : start local development server
- `npm run build` : production build
- `npm run start` : serve production build
- `npm run lint` : ESLint check
- `npm run typecheck` : TypeScript strict check
- `npm run test` : Vitest unit test suite
- `npm run db:generate` : generate Drizzle migrations
- `npm run db:migrate` : apply Drizzle migrations
- `npm run db:seed` : run local seed script (never seed sample items in production)

## Rules for Contributors and AI Tools

- Do not invent business information, products, prices, testimonials, or contact details.
- Follow all exclusions in `DESIGN_SYSTEM.md` section 2.
- Keep `TASK_TRACKER.md` and `CHANGELOG.md` updated in the same commit as code changes.
