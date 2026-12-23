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
cp .env.example .env.local   # fill in local values
npm run dev
```

Available scripts:

- `npm run dev` : start local development server
- `npm run build` : production build
- `npm run start` : serve production build
- `npm run lint` : ESLint check
- `npm run typecheck` : TypeScript strict check
- `npm run db:generate` : generate Drizzle migrations
- `npm run db:migrate` : apply Drizzle migrations
- `npm run db:seed` : run local seed script (never seed sample items in production)

## Rules for Contributors and AI Tools

- Do not invent business information, products, prices, testimonials, or contact details.
- Follow all exclusions in `DESIGN_SYSTEM.md` section 2.
- Keep `TASK_TRACKER.md` and `CHANGELOG.md` updated in the same commit as code changes.
