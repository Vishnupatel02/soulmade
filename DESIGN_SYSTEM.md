# DESIGN_SYSTEM

Last updated: 2026-12-23
Status: proposed in Phase 2, tokens are implemented in Phase 3

## 1. Design concept: "The yarn label"

The visual identity borrows from the objects a crocheter actually handles: unbleached cotton, dyed yarn skeins, paper hang tags tied with thread, marigold garlands, and the small handwritten label on a handmade piece.

The storefront should feel like a well made label on a handmade object: quiet paper ground, one strong dye colour, generous space around real product photos, and a clear place where the maker's name is written.

One memorable element carries the brand: **the stitch line**, a thin dashed rule resembling a crochet chain stitch, used only as a section divider and around the product photo frame. Everything else stays restrained.

## 2. Explicitly avoided patterns

The owner excluded: harsh gradients, blue side icons, pure white backgrounds, rainbow colouring, drop shadows on everything, three feature cards in a row, emojis, liquid glass, em dashes, Inter / Geist / Space Grotesk fonts, decorative coloured stripes, fake testimonials, bento grids, terminal windows, "It's not X, it's Y" copy, checkmark bullets, three pricing tiers, missing real product demonstrations, excessively rounded corners, purple and black schemes, skeleton loaders, radial orbs, dot grids, sparkle icons, animated arrows, missing Terms of Service or Privacy Policy, hover animations everywhere, neon colours, generic pastel schemes.

Additional rules from this system: no card grid where every tile has the same radius and shadow, no tracked all-caps eyebrow labels above every heading, no middle dot separators, no monospace for decorative labels, no "arrow" suffix on link text. Motion is used only to confirm a user action (cart added, menu opened, form error) and never as a decorative entrance on every section.

## 3. Colour tokens

Palette named for materials: cotton, indigo, marigold, pistachio, madder.

| Token | Hex | Role |
|-------|-----|------|
| `--cotton-50` | `#F3EFE4` | Page background (never pure white) |
| `--cotton-100` | `#E9E2D0` | Raised surfaces, image mat, table header |
| `--cotton-200` | `#D6CCB4` | Borders, stitch line on light |
| `--ink` | `#1E2A26` | Primary text, deep pine ink |
| `--ink-soft` | `#4A5752` | Secondary text, captions |
| `--indigo-vat` | `#2C4058` | Primary action (add to cart, checkout), header on dark sections |
| `--indigo-vat-hover` | `#22334A` | Primary hover and active |
| `--marigold` | `#C77A12` | Accent used sparingly: price highlight is ink, marigold is for the custom order call to action and focus ring |
| `--pistachio` | `#6E7F55` | Success, in stock, delivered |
| `--madder` | `#9A4436` | Error, sold out, destructive admin action |

Usage ratio: cotton and ink carry about 85 percent of the surface, indigo about 10, marigold and the status colours about 5. Contrast: ink on cotton is about 13:1; indigo on cotton about 9:1; all pairs meet WCAG AA for normal text. Marigold is not used for small text on cotton; it is used for fills with ink text or as a non-text focus ring.

Dark surfaces: the footer and the admin sidebar use `--indigo-vat` background with cotton text. No black and purple combination anywhere.

## 4. Typography

| Role | Family | Source | Why |
|------|--------|--------|-----|
| Display and headings | Fraunces (variable, weights 400 to 700, optical size auto) | Google Fonts, self hosted via `next/font` | A soft, slightly wonky serif with warmth and character that suits handcraft. Used at large sizes for page titles and product names only |
| Body, UI, forms, admin | Atkinson Hyperlegible | Google Fonts, self hosted via `next/font` | Highly legible at small sizes, designed for clarity, distinctive enough to avoid looking like a default system stack |
| Numerals (price, order numbers) | Atkinson Hyperlegible with `font-variant-numeric: tabular-nums` | same | Aligned prices in tables and order summaries |

No third family. No monospace.

Type scale (rem, 16px base), fluid with `clamp()` between 360px and 1280px viewports:

| Token | Mobile to desktop | Line height | Use |
|-------|-------------------|-------------|-----|
| `display` | 2.4 to 4.25 | 1.05 | Homepage headline only |
| `h1` | 2 to 3 | 1.1 | Page titles |
| `h2` | 1.5 to 2 | 1.15 | Section titles |
| `h3` | 1.25 to 1.4 | 1.25 | Product names on detail page, admin section |
| `body-lg` | 1.125 | 1.6 | Product description, lead paragraph |
| `body` | 1 | 1.6 | Default |
| `small` | 0.875 | 1.5 | Captions, helper text, admin tables |
| `label` | 0.8125 | 1.4 | Form labels, buttons (weight 700, sentence case, letter spacing 0.01em) |

Measure: body text max 68ch. Headings max 24ch on display, 40ch on h2.

## 5. Spacing, radius, borders

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px. Section vertical rhythm 64px mobile, 96 to 128px desktop.
- Radius: 2px on inputs and tags, 4px on buttons and images, 0 on tables and admin panels. Nothing above 8px.
- Borders: 1px solid `--cotton-200` for structure. No box shadows in the storefront. Admin may use one subtle inset border for sticky bars only.
- Stitch line: `border-top: 2px dashed var(--cotton-200)` or a 6px repeating background of short dashes. Only as a section divider, never inside text.

## 6. Layout

### Storefront

- Container: max width 1200px, gutters 20px mobile, 32px tablet, 48px desktop.
- Header: cotton background, brand wordmark left in Fraunces, navigation in Atkinson. On mobile a bottom or top sheet menu opened by a labelled "Menu" button, cart count always visible.
- Homepage order: (1) hero with one real product photograph and a short honest headline, call to action "Shop the collection"; (2) category strip as a horizontal list of large photo links; (3) selected products in a two column grid on mobile, three on desktop, with product name, price and stock state under the photo; (4) custom order section on indigo background with marigold button; (5) maker note short paragraph; (6) footer with contact, policies, shipping.
- No three equal feature cards. No bento grid. Category strip and product grid are content driven, not decorative.
- Product card: photograph on `--cotton-100` mat, 4:5 aspect ratio, name below in body weight 700, price in tabular numerals, availability as a small text line. Hover only underlines the product name; no lift, no zoom on hover.
- Product detail: photo gallery left, purchase panel right on desktop; stacked on mobile with gallery first. Customisation choices as radio groups or a select, never a free text box alone for priced choices. Quantity stepper. Primary button "Add to cart" in indigo. Below: description, materials and care, lead time, delivery estimate from real settings, customisation note.
- Cart and checkout: single column on mobile, order summary sticky on desktop. Minimal fields with visible labels, inline errors in madder, no floating placeholder labels.
- Empty states give direction: empty cart explains how to add an item and links to the catalogue. Empty category says no products are listed yet and offers custom order.

### Admin

- Left sidebar (indigo, cotton text) on desktop, collapsible top bar on mobile. Content area on cotton-50 with plain bordered tables. Density higher than storefront. Same tokens, no separate theme.

## 7. Photography direction (brief for the maker)

Real photos only. No stock photos, no generated images, no AI generated products.

- Light: daylight from a window, no flash, soft shadows. Shoot in the morning.
- Background: a plain cloth in cotton, jute or a muted solid that contrasts with the product. Avoid busy bedsheets.
- Composition: one clean front photo on plain background; one close up showing stitch texture; one in-hand or in-use photo for scale; for bouquets one styled photo in a simple vase or wrapped as delivered.
- Phone camera is sufficient. Use portrait 4:5. Keep the subject filling about 70 percent of the frame.
- Minimum 1600px on the long edge. Do not apply filters. Do not use portrait mode blur on the whole product.
- Every image needs an alt text describing what is shown, written in the admin product form.

## 8. Copy voice

Plain, warm, specific, first person from the maker where appropriate. Sentence case. Say what the item is, what it is made from, how long it takes. Never claim reviews, customer counts or awards that are not real. No exclamation marks in headings. No em dashes anywhere in interface text or documents; use commas, full stops or parentheses.

## 9. Accessibility and responsiveness

- Breakpoints: 360, 640, 768, 1024, 1280, 1536 px. Mobile first.
- Focus ring: 2px solid `--marigold` with 2px offset, always visible on keyboard focus.
- Touch targets at least 44px.
- Respect `prefers-reduced-motion`; all motion disabled under it.
- Forms: label above field, error text linked with `aria-describedby`, error summary at top on submit.
- Images have meaningful alt text; decorative stitch lines are CSS only.

## 10. Component primitives to build in Phase 3

Button (primary, secondary, quiet), TextField, TextArea, Select, RadioGroup, QuantityStepper, ProductCard, ProductGallery, Price, StockBadge, StitchDivider, SiteHeader, SiteFooter, CartDrawer or CartPage summary, AdminTable, StatusPill, ConfirmDialog, Toast. Each documented with states: default, hover, focus, disabled, loading, error.
