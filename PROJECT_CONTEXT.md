# PROJECT_CONTEXT

Last updated: 2026-12-23
Status: Phase 1 complete (discovery), Phase 2 documented and awaiting owner input

## 1. What this project is

A real, production e-commerce website for a new handmade crafts business run by the owner's sister.
The business sells handmade crochet and handcrafted products, including:

- Crochet flower bouquets
- Handmade crochet bags
- Crochet chains and accessories
- Decorative flowers
- Home decorations
- Customised handmade products (made to order)

The website has two jobs:

1. Customer-facing storefront: showcase products, accept orders, support custom order requests, show order status and contact details.
2. Business back office: let the owner manage products, images, stock, orders, customers and basic sales reporting without a developer.

This is a real business website, not a portfolio piece. Decisions must favour reliability, security, low cost of ownership and maintainability by one non-technical operator plus AI coding tools.

## 2. Current workspace state (discovered 2026-12-23)

- Workspace folder: `D:\handmade website`
- Contents: empty. No files, no git repository, no package manifest, no configuration, no assets.
- No existing work to preserve or migrate.
- Nothing has been installed or scaffolded yet. Phase 1 is planning only.
- The sandbox shell was unavailable during Phase 1 due to environment startup, so installed toolchain versions (Node, package managers, Git) are verified at the start of Phase 3 and recorded in TECH_STACK.md.

## 3. Business facts confirmed so far

Only the following are confirmed by the owner:

- Products are handmade crochet and handcrafted items in the categories listed above.
- The business is new.
- Customised products are part of the offering.

Nothing else is confirmed. Business name, selling region, currency, real product list, prices, stock, delivery terms, return policy, contact details and payment method are all unknown and must come from the owner. Do not invent them. Open items are tracked in `PROJECT_REQUIREMENTS.md` section "Open questions".

## 4. Decisions already made

| ID | Decision | Reason |
|----|----------|--------|
| D-001 | Use nine root-level project documents as the shared source of truth | Required so other tools (including Antigravity) can continue without repeating work |
| D-002 | Working method is phased (Phase 1 to 7) and phases are not executed blindly | Owner instruction |
| D-003 | Start with a modular monolith, not microservices | Small business, one operator, low traffic, lowest operational cost |
| D-004 | Never store payment card data; use a hosted payment provider checkout | Security and PCI scope reduction |
| D-005 | No fabricated products, prices, reviews, statistics or business claims anywhere in code or content | Owner instruction; legal and trust risk |
| D-006 | No paid service is mandatory before discussing free or cheaper alternatives | Owner instruction; business must start with near-zero fixed cost |
| D-007 | Design excludes generic AI-template patterns (full list in DESIGN_SYSTEM.md) | Owner instruction; brand differentiation |

## 5. Team and roles

- Business owner: the sister. Product creation, stock, order fulfilment, pricing, business policy, final brand decisions.
- Developer/operator: the person who commissioned this project. Owns code, deployment, domain, accounts.
- AI coding tools: implement and maintain code using the project documents. They must update `TASK_TRACKER.md` and `CHANGELOG.md` after any change.

## 6. How to continue this project

1. Read all nine root documents. Start here, then `PROJECT_REQUIREMENTS.md`, `TECH_STACK.md`, `ARCHITECTURE.md`.
2. Check `TASK_TRACKER.md` for the current phase and next task.
3. Check `CHANGELOG.md` for the latest verified state.
4. Do not reopen settled decisions in section 4 without recording why in `CHANGELOG.md`.
5. Update `TASK_TRACKER.md` and `CHANGELOG.md` in the same change as any code you write.
