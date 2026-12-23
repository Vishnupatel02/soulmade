# CHANGELOG

Format: date, phase, what changed, files touched, tests performed, outstanding issues. Newest entry at the top.

## 2026-12-23, soulmate handcrafted gifts redesign, search, testimonials, Instagram, and UPI/COD checkout

### Key changes
- **Brand identity & hero (`src/lib/site.ts`, `src/app/layout.tsx`, `src/app/(storefront)/page.tsx`, `src/components/ui/BrandLogo.tsx`)**: replaced "Handmade Crochet" / old hero headline with **soulmate** / **handcrafted gifts** in a full-width editorial hero. Removed the right-side "First photo set pending" panel. Added drop-in `public/brand/` folder (`logo.svg`) used in header, footer, and as a subtle transparent hero watermark.
- **Navigation (`src/components/layout/SiteHeader.tsx`, `src/components/layout/SiteFooter.tsx`)**: added slim top **Need help? WhatsApp us** bar (links to real WhatsApp number when set, `/contact` fallback otherwise), horizontal primary category navigation (**Bouquets**, **Mould Art**, **Resin Art**, **Photo Frames**), and secondary nav strip/mobile drawer for All products, Custom order, Track order, About, Contact, and Cart.
- **Search (`src/lib/search.ts`, `src/components/storefront/SearchBar.tsx`, `src/modules/catalog/queries.ts`, `src/app/(storefront)/shop/page.tsx`)**: prominent search bar with clear button and synonym expansion across product name, category name, descriptions, materials, and new `products.tags` field.
- **Testimonials & Instagram (`src/components/storefront/TestimonialScreenshot.tsx`, `src/app/(storefront)/page.tsx`)**: added **What our customers say** (*Real notes from real makers and friends.*) wired to `public/testimonials/whatsapp-feedback-1.webp` (no fabricated names/reviews; displays honest notice if file not yet copied) and **Instagram @soul.made69** section directly below.
- **UPI & COD checkout (`src/lib/payments/upi.ts`, `src/components/storefront/CheckoutForm.tsx`, `src/components/storefront/UpiPaymentPanel.tsx`, `src/modules/orders/server.ts`, `src/app/(storefront)/order/[orderNumber]/confirmation/page.tsx`)**: removed Razorpay as required checkout provider. Added UPI app selector (Google Pay, PhonePe, Paytm, BHIM, Any UPI app), valid `upi://pay` / app-scheme intent builder, copyable UPI ID, optional UTR submission stored for manual admin verification (never auto-marks paid), and COD flow.
- **Database schema (`src/db/schema/index.ts`, migration `0003_handy_doctor_strange.sql`)**: added `products.tags`, `orders.upi_app`, `orders.upi_reference`, `site_settings.upi_id`, and `site_settings.upi_payee_name`. Updated `src/db/seed.ts` to include the 4 primary categories alongside existing categories.
- **Admin updates**: added search tags to `ProductForm.tsx`, merchant UPI ID & payee name to `AdminSettingsForm.tsx`, and displayed selected UPI app + submitted UTR on `/admin/orders/[id]`.

### Verification results
- `npm run db:generate`: passed (`0003_handy_doctor_strange.sql`).
- `npm run typecheck`: passed (0 errors).
- `npm run test`: passed (3 files, 24/24 tests including `tests/unit/upi-search.test.ts`).
- `npm run lint`: passed (0 errors).
- `npm run build`: passed (32 routes).

### Still required from owner
- Copy `Screenshot 2026-12-23 191434.webp` (not present at `/mnt/data/` on Windows) into `public/testimonials/whatsapp-feedback-1.webp`.
- Drop brand logo into `public/brand/logo.svg`.
- Configure `DATABASE_URL` (Neon), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, real WhatsApp number, and merchant UPI ID in `/admin/settings`.

## 2026-12-23, Supabase Storage integration and product card hover-reveal polish

### Key changes
- **Storage infrastructure (`src/lib/storage/supabase.ts`, `src/lib/images.ts`, `src/app/api/admin/upload/route.ts`, `src/modules/admin/actions.ts`, `.env.example`, `src/lib/env.ts`, `next.config.ts`)**: kept Neon PostgreSQL + Drizzle untouched and added server-only Supabase Storage REST upload/delete support (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`). Preserved Cloudinary and local `public/uploads/` fallbacks. Remote image deletion cleans up Supabase objects when removed from a product.
- **Product card hover animation (`src/components/storefront/ProductCard.tsx`, `src/app/globals.css`)**: added pure CSS hover-lift (`translateY(-4px)`), image scale (`scale(1.04)`), and smooth hover/focus reveal panel displaying name, price, availability, and "View product" on desktop pointer devices without layout shift. Touchscreens retain always-visible metadata below the photo. Respects `prefers-reduced-motion`.
- **Tests**: added Supabase and local image URL resolution tests in `tests/unit/security-payments-validation.test.ts`.

### Verification results
- `npm run typecheck`: passed (0 errors).
- `npm run test`: passed (2 files, 18/18 tests).
- `npm run lint`: passed (0 errors).
- `npm run build`: passed (32 routes).

## 2026-12-23, Dual purchase channel: Buy Directly / Buy on Meesho / Ask the Seller

### Key changes
- **Schema (`src/db/schema/index.ts`, migration `0002_abnormal_kronos.sql`)**: added `meesho_enabled` (boolean) and `meesho_status` (`not_listed` | `listed` | `out_of_stock` | `paused`) with check constraint on `products`.
- **Validation gate (`src/lib/validation.ts`)**: added `canShowBuyOnMeesho()` ensuring the "Buy on Meesho" option never renders unless enabled, listed, and backed by a valid `https://` URL.
- **Admin controls (`src/modules/admin/actions.ts`, `src/components/admin/ProductForm.tsx`, `src/app/admin/(protected)/products/page.tsx`)**: dedicated Meesho purchase channel fieldset per product (exact listing URL, listing status dropdown, enable/disable toggle). Rejects enabling without a valid `https://` URL.
- **Storefront (`src/app/(storefront)/product/[slug]/page.tsx`, `src/components/storefront/ProductCard.tsx`, `src/components/storefront/AskSellerModal.tsx`)**: clearly separates **Option 1: Buy directly on this website**, **Option 2: Buy on Meesho** (with exact messaging and separate-order note), and **Option 3: Ask the seller**. Website and Meesho availability stay fully independent.
- **Tests**: added `canShowBuyOnMeesho` cases in `tests/unit/security-payments-validation.test.ts`.

### Verification results
- `npm run db:generate`: passed (`0002_abnormal_kronos.sql`).
- `npm run typecheck`: passed (0 errors).
- `npm run test`: passed (2 files, 17/17 tests).
- `npm run lint`: passed (0 errors).
- `npm run build`: passed (32 routes).

## 2026-12-23, Complete local storefront, Ask the Seller, Meesho channel, /admin, Razorpay, and uploads

### Key changes
- **Database schema (`src/db/schema/index.ts`, migration `0001_yummy_rhino.sql`)**: extended to 19 tables with `product_enquiries`, `products.meesho_url`, `site_settings.meesho_shop_url`, and `site_settings.meesho_section_enabled`.
- **Security & auth**: implemented zero-native-dependency `scrypt` + `timingSafeEqual` password hashing (`src/lib/security.ts`), opaque hashed DB sessions (`src/modules/auth/session.ts`), sliding-window rate limiting (`src/lib/rate-limit.ts`), audit logging, strict Zod validation (`src/lib/validation.ts`), safe `https://` URL enforcement for Meesho and tracking links, and `scripts/create-admin.ts`.
- **Storefront completed**: live DB-backed `/`, `/shop` (search, category filter, sort), `/category/[slug]`, `/product/[slug]` (gallery, variants, quantity, add to cart, **Ask the Seller About This Product**, optional **Available on Meesho** link), `/cart`, `/checkout`, `/order/[orderNumber]/confirmation`, `/track`, `/custom-order`, `/contact`, and policy pages.
- **Meesho sales channel**: optional per-product Meesho listing URL, optional Meesho shop link in footer, and configurable homepage Meesho section (`src/components/storefront/MeeshoSection.tsx`). Does not invent URLs, scrape Meesho, or imply automatic inventory sync.
- **Separate `/admin` panel**: indigo-vat sidebar shell (`src/components/admin/AdminShell.tsx`), `/admin/login`, live dashboard (`/admin`), products CRUD with image uploads and variant editor, categories, orders & status transitions, product enquiries, custom requests, inventory adjustments, and website/Meesho settings.
- **Payments & notifications**: Razorpay REST order creation, HMAC-SHA256 payment signature verification (`POST /api/payments/razorpay/verify`), raw-body webhook handler with idempotency (`POST /api/webhooks/razorpay`), manual UPI confirmation fallback, and Resend email helper (`src/lib/notifications.ts`).
- **Safe image uploads**: `POST /api/admin/upload` checks admin session, MIME type, 8 MB limit, magic bytes (JPG/PNG/WebP, no SVG), and uses Cloudinary when configured or local `public/uploads/` otherwise.
- **Next.js config**: removed `cacheComponents: true` from `next.config.ts` so dynamic cookie/session e-commerce routes work cleanly with SSR.
- **Tests**: added `vitest.config.ts` and `tests/unit/security-payments-validation.test.ts`.

### Verification results
- `npm run db:generate`: passed (19 tables, migration `0001_yummy_rhino.sql`).
- `npm run typecheck`: passed (0 errors).
- `npm run test`: passed (2 test files, 16/16 tests).
- `npm run lint`: passed (0 errors).
- `npm run build`: passed (32 routes compiled cleanly).

### Not yet executed (require live credentials / owner info)
- Live `npm run db:migrate`, `npm run db:seed`, and `scripts/create-admin.ts` (awaiting `DATABASE_URL`).
- Live browser end-to-end DB flows (awaiting provisioned Postgres DB).
- Live Razorpay charges, Cloudinary uploads, and Resend emails (awaiting provider credentials and merchant KYC).
- Real brand name, contact details, WhatsApp number, Meesho URLs, product photos, prices, and legal policy text.

## 2026-12-23, Phase 3: Project foundation, design system, and database schema

### Toolchain verified
- Node.js `v24.14.0`, npm `11.9.0`, Git `2.51.1.windows.1`, Python `3.12.10`.
- `pnpm`, `docker`, and `psql` are not installed.

### Decisions and pinned versions
- Initialised Git repository on `main`; baseline docs commit `152936f`.
- Next.js `16.5.3` (App Router, Turbopack, `cacheComponents`), React `19.3.1`, TypeScript `^5` (strict), Tailwind CSS `4.3.3`, ESLint `^10`, `@types/node` `^24.19.5` (bumped from `^20` to match Node 24 and satisfy `vitest@5.1.2`).
- Core packages: `zod` `^4.6.7`, `drizzle-orm` `^0.45.4`, `@neondatabase/serverless` `^1.2.2`.
- Dev tools: `drizzle-kit` `^0.31.11`, `tsx` `^4.23.16`, `vitest` `^5.1.2`.
- Followed `DESIGN_SYSTEM.md` strictly: cotton, ink, indigo-vat, marigold, pistachio, madder palette; Fraunces + Atkinson Hyperlegible via `next/font/google`; stitch-line divider; zero shadows, zero stock imagery, zero fabricated business claims or em dashes.

### Files created or updated
- Root: `.gitignore`, `README.md`, `.env.example`, `AGENTS.md`, `eslint.config.mjs`, `next.config.ts` (security headers baseline + Cloudinary remote pattern), `package.json`, `package-lock.json`, `tsconfig.json`, `drizzle.config.ts`, `PHOTO_SHOOTING_GUIDE.md`.
- Core libs: `src/lib/env.ts`, `src/lib/money.ts`, `src/lib/slug.ts`, `src/lib/site.ts`.
- Database: `src/db/client.ts`, `src/db/schema/index.ts` (18 tables), `src/db/seed.ts` (6 confirmed categories only), `src/db/migrations/0000_aromatic_thunderball.sql`.
- Styles and layout: `src/app/globals.css`, `src/app/layout.tsx`, `src/app/not-found.tsx`, `src/app/api/health/route.ts`.
- Components: `src/components/ui/Button.tsx`, `StitchDivider.tsx`, `Price.tsx`, `StockBadge.tsx`, `FormFields.tsx`, `QuantityStepper.tsx`, `StatusPill.tsx`; `src/components/layout/SiteHeader.tsx`, `SiteFooter.tsx`, `PolicyPage.tsx`.
- Storefront routes: `/`, `/shop`, `/category/[slug]`, `/cart`, `/custom-order`, `/track`, `/contact`, `/about`, `/shipping`, `/returns`, `/terms`, `/privacy`.
- Tests: `tests/unit/money-slug.test.ts`.
- Docs: `TASK_TRACKER.md`, `CHANGELOG.md`.

### Tests performed
- `npm run db:generate`: passed (18 tables, SQL migration generated).
- `npm run typecheck`: passed with 0 errors (fixed `Omit<..., "id">` in `FormFields.tsx`).
- `npm run test`: passed (5/5 tests in `tests/unit/money-slug.test.ts`).
- `npm run lint`: passed with 0 errors.
- `npm run build`: passed cleanly (22 static/dynamic routes prerendered; removed `dynamic = "force-dynamic"` from `/api/health` for Next.js 16 `cacheComponents` compatibility).

### Outstanding issues
- `DATABASE_URL` not yet set; live migration and seed await Neon/PostgreSQL provisioning.
- Business owner answers pending in `PROJECT_REQUIREMENTS.md` section 5.
- `nextlevelbuilder/ui-ux-pro-max-skill` not installed locally.

## 2026-12-23, Phase 1 and Phase 2: Discovery and planning

### Decisions made
- D-001 to D-007 recorded in PROJECT_CONTEXT.md.
- Architecture: modular monolith, Next.js, PostgreSQL, Drizzle, hosted payment provider.
- Stack: Next.js App Router with TypeScript, Tailwind CSS, PostgreSQL on Neon, Drizzle ORM, Zod, Auth.js (or Better Auth), Argon2id, Cloudinary, Resend, Razorpay, Vitest and Playwright. See TECH_STACK.md.
- Design direction: "The yarn label" concept with cotton, indigo vat, marigold, pistachio and madder palette and Fraunces plus Atkinson Hyperlegible fonts. See DESIGN_SYSTEM.md.

### Files created
- PROJECT_CONTEXT.md
- PROJECT_REQUIREMENTS.md
- TECH_STACK.md
- ARCHITECTURE.md
- DESIGN_SYSTEM.md
- DATABASE_SCHEMA.md
- SECURITY.md
- TASK_TRACKER.md
- CHANGELOG.md

### Files changed
None, workspace was empty.

### Tests performed
- File listing of `D:\handmade website`: empty, confirmed via file tools.
- No code exists, so no automated tests were run.

### Outstanding issues
- Sandbox shell was still starting, so installed Node, npm and git versions were not checked. Planned as first task of Phase 3.
- Business owner answers pending for questions in PROJECT_REQUIREMENTS.md section 5.
- Hosting option and payment approach need owner confirmation before Phase 7.
- User requested installation of the skill `nextlevelbuilder/ui-ux-pro-max-skill`. Attempted WebFetch of the repository README failed because github.com and raw.githubusercontent.com are not on the app network allowlist, and the sandbox shell was not ready. Not installed. To install on the developer machine, run in the project folder: `npx uipro-cli init --ai claude` (verify the current command in the repository README first), or clone the repository into the project's `.claude/skills/ui-ux-pro-max` folder. After installation restart Claude and confirm with "use ui-ux-pro-max skill". Use it as design input only; it must not override the design exclusions listed in DESIGN_SYSTEM.md section 2.
