# TASK_TRACKER

Last updated: 2026-12-23
Current phase: Phase 2 documented and awaiting owner answers. Phase 3 not started.

Status values: TODO, IN PROGRESS, BLOCKED (waiting on owner answer), DONE (verified only).

## Phase 1: Workspace inspection and requirements discovery

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P1-01 | Inspect workspace folder for existing files and config | DONE | `D:\handmade website` is empty, no git repo |
| P1-02 | Check installed dev environment (Node, npm, git) | TODO | Sandbox shell was starting during Phase 1. Run at start of Phase 3 |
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
| P3-01 | Verify Node, npm, git versions and record in CHANGELOG | TODO | |
| P3-02 | Initialise git repository, add .gitignore and README | TODO | |
| P3-03 | Scaffold Next.js with TypeScript strict, Tailwind, ESLint | TODO | |
| P3-04 | Configure design tokens and self hosted fonts (Fraunces, Atkinson Hyperlegible) | TODO | |
| P3-05 | Build component primitives listed in DESIGN_SYSTEM.md section 10 | TODO | |
| P3-06 | Configure environment validation and .env.example | TODO | |
| P3-07 | Configure Drizzle, create schema and first migration, local database | TODO | |
| P3-08 | Seed script with categories only and one clearly marked sample product for layout testing, never shown as real | TODO | Sample data kept out of production |
| P3-09 | Layout shell: header, footer, mobile menu, legal page placeholders | TODO | |
| P3-10 | Photo shooting guide document for the maker | TODO | |

## Phase 4: Customer-facing website

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P4-01 | Homepage | TODO | |
| P4-02 | Catalogue with category filter, search, sort | TODO | |
| P4-03 | Product detail with gallery, options, availability | TODO | |
| P4-04 | Cart | TODO | |
| P4-05 | Checkout and order confirmation | TODO | |
| P4-06 | Order tracking | TODO | |
| P4-07 | Custom order request form | TODO | |
| P4-08 | Contact and static legal pages with real owner content | BLOCKED | Needs owner details |
| P4-09 | Responsive and accessibility checks | TODO | |

## Phase 5: Business administration

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P5-01 | Admin authentication, sessions, rate limit | TODO | |
| P5-02 | Dashboard | TODO | |
| P5-03 | Product and category management with image upload | TODO | |
| P5-04 | Inventory management | TODO | |
| P5-05 | Order management and status history | TODO | |
| P5-06 | Custom request handling | TODO | |
| P5-07 | Customers list | TODO | |
| P5-08 | Reports | TODO | |
| P5-09 | Audit log | TODO | |

## Phase 6: Payment integration and notifications

| ID | Task | Status | Notes |
|----|------|--------|-------|
| P6-01 | Owner KYC and Razorpay account (owner action) | BLOCKED | |
| P6-02 | Hosted checkout creation and return verification | TODO | |
| P6-03 | Webhook handler with signature and idempotency | TODO | |
| P6-04 | Notification outbox and email templates | TODO | |
| P6-05 | Manual UPI payment confirmation flow | TODO | |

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

- Shell environment unavailable at end of Phase 1, tool versions unverified.
- Requested skill `nextlevelbuilder/ui-ux-pro-max-skill` not installed. WebFetch and raw.githubusercontent.com are blocked by the app network allowlist and the sandbox shell was still starting. Install manually (see CHANGELOG 2026-12-23 note) or allow github.com and raw.githubusercontent.com in Setup, Capabilities, then rerun the install.
- Once installed, apply its design guidance to Phase 3 token and primitive decisions only where it does not conflict with DESIGN_SYSTEM.md exclusions.
- All business facts beyond product categories are unconfirmed (see PROJECT_REQUIREMENTS.md section 5).
- No real product photos yet. Layout must not depend on stock imagery.

## Next step

Receive owner answers (at minimum questions 1, 2, 6, 7, 12, 13 in PROJECT_REQUIREMENTS.md), then start P3-01 to P3-03.
