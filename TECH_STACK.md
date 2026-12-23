# TECH_STACK

Last updated: 2026-12-23
Status: proposed in Phase 2. Versions are verified and pinned at the start of Phase 3 (see section 6).

Selection rules used: established and actively maintained, secure by default, free or low cost to start, one language across frontend and backend, small dependency count, easy for AI tools to work with.

## 1. Recommended stack

| Layer | Choice | Why |
|-------|--------|-----|
| Language | TypeScript (strict) | One language for storefront, admin and server. Types catch mistakes in money and order logic early |
| Framework | Next.js (App Router) with React | Server rendered pages (needed for SEO and fast mobile first paint), API route handlers and server actions in the same codebase, mature ecosystem, first class image optimisation, works with all mainstream hosts |
| Styling | Tailwind CSS (configured with the design tokens from DESIGN_SYSTEM.md) plus a small set of hand written component styles | Fast consistent responsive layout without pulling in a heavy UI kit whose default look would fight the brand. No generic component library |
| Database | PostgreSQL | Relational data (products, orders, order items, customers) with transactions and constraints. Free managed tier available. Supports full text search, JSONB for customisation snapshots and audit data |
| Database host | Neon (serverless Postgres, free tier) | No server to manage, connection pooling included, branching for preview environments, automated backups. Supabase is the fallback if a single vendor dashboard is preferred |
| ORM / query layer | Drizzle ORM with drizzle-kit migrations | Typed SQL, parameterised queries by default (prevents SQL injection), plain SQL escape hatch, lightweight compared with heavier ORMs, schema lives in version control |
| Validation | Zod | One schema validates forms, API input and environment variables at the boundary |
| Authentication (admin) | Auth.js (NextAuth) credentials provider with database sessions, or Better Auth if it proves simpler at implementation time. Final pick is recorded in CHANGELOG | Maintained libraries with CSRF safe cookie sessions. Admin only, no public signup |
| Password hashing | Argon2id via `@node-rs/argon2` or `argon2` | OWASP recommended password hash. bcrypt is the fallback if native build is a problem on the chosen host |
| File storage | Cloudinary (free tier) for product images, signed uploads from admin only | Automatic format and size transformation, CDN delivery, no server disk to manage. Free tier limits are checked at Phase 3. Fallback: S3 compatible object storage (Cloudflare R2) |
| Email | Resend (free tier) for order and status notifications | Simple transactional API, good deliverability. SMTP to the owner's existing mailbox is the fallback |
| Payments | Razorpay (India, expected market) hosted checkout and webhooks, plus Stripe as option if international sales start | No monthly fee, pay per transaction only. Hosted checkout keeps card data out of our systems. Final choice depends on owner's business bank and KYC |
| Tests | Vitest for unit tests (pricing, order state transitions, stock logic), Playwright for end to end critical paths (browse, add to cart, checkout, admin login, product edit) | Established, fast, no paid service |
| Lint and format | ESLint with Next.js config and Prettier | Standard |
| Rate limiting | Upstash Redis free tier with `@upstash/ratelimit`, or a Postgres backed limiter if traffic stays very low | Protects login, checkout and contact forms from abuse. Free tier is sufficient |
| Deployment | Phase 7 decision. Default: Vercel Pro (about USD 20 per month) because Vercel's Hobby plan is for non-commercial personal use and this is a commercial site. Low cost alternative: a small VPS running Docker, Caddy and the Next.js app (about INR 400 to 700 per month) | Zero ops versus lower cost. Both are documented in ARCHITECTURE.md. The owner chooses before launch |
| Error monitoring | Sentry free tier, optional | Server and client error visibility. Can be added after launch |

## 2. Dependencies deliberately not used

- No UI component kit (MUI, Chakra, shadcn default theme, Bootstrap): generic look conflicts with the design direction and adds weight.
- No state management library (Redux, Zustand): cart state is small. Use server backed cart via cookie plus server components, or React context where needed.
- No CSS-in-JS runtime.
- No Prisma: heavier runtime and code generation; Drizzle is sufficient. Not a strong rejection, just simpler.
- No microservice framework, message broker, Redis cache layer, Kubernetes, Elasticsearch. Not justified at this scale.
- No custom payment card form.

## 3. Runtime requirements

- Node.js current LTS, at least the version required by the chosen Next.js major.
- npm as package manager (bundled, no extra install). pnpm is acceptable if already installed.
- Git for version control. The workspace is currently not a git repository; Phase 3 initialises it.

## 4. Cost summary at launch

| Service | Free tier | When paid starts |
|---------|-----------|------------------|
| Neon Postgres | Yes | Only on high storage or compute use |
| Cloudinary | Yes | Only on large image volume or transformations |
| Resend email | Yes (daily and monthly caps) | Only on high email volume |
| Upstash rate limit | Yes | Only on high request volume |
| Razorpay / Stripe | No monthly fee | Per transaction fee only |
| Domain | No | About INR 800 to 1500 per year, required |
| Hosting | Vercel Pro paid, or VPS paid | Required at launch because site is commercial |
| Sentry | Yes | Optional |

No paid service is activated without stating the amount and getting approval. Razorpay activation requires the owner's business and bank KYC.

## 5. Compatibility and licensing checks done

- Next.js, React, Tailwind CSS, Drizzle ORM, Zod, Auth.js, Playwright, Vitest: MIT or Apache 2.0 open source licences, compatible with commercial use.
- PostgreSQL: PostgreSQL licence, permissive.
- Cloudinary, Neon, Resend, Upstash, Razorpay, Vercel: commercial hosted services under their own terms. Their free tier limits and terms must be re-checked on the day of signup because they change.

## 6. Phase 3 verification checklist

Before writing application code, run in the workspace shell and record results in CHANGELOG.md:

1. `node --version`, `npm --version`, `git --version`
2. Confirm the latest stable Next.js major and its minimum Node version
3. Create the project with `create-next-app`, commit the lockfile
4. Enable strict TypeScript and record exact pinned versions in `package.json`
