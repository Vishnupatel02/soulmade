# PROJECT_REQUIREMENTS

Last updated: 2026-12-23
Stage: initial requirements, priorities proposed by the developer, business answers pending

## 1. Actors

- Visitor: browses products, may request a custom item or contact the owner.
- Customer: places an order, optionally with customisation, and tracks it. Checkout as guest is the baseline. Customer account is optional and not in the first release.
- Administrator (business owner): logs in to a protected `/admin` area to manage products, stock, orders, custom requests, customers and reports.

## 2. Functional requirements

Priority meaning: MUST = first working release, SHOULD = next, COULD = later.

### 2.1 Storefront (customer-facing)

| ID | Requirement | Priority |
|----|-------------|----------|
| F-01 | Homepage: brand introduction, featured products, product categories, custom order call to action, contact strip | MUST |
| F-02 | Product catalogue with category filter, search and sorting by price/newest | MUST |
| F-03 | Category pages: bouquets, bags, chains and accessories, decorative flowers, home decoration, custom | MUST |
| F-04 | Product detail page: image gallery, title, description, price, availability, customisation choices, quantity, add to cart | MUST |
| F-05 | Product stock status shown accurately: in stock, made to order, sold out | MUST |
| F-06 | Shopping cart persisted across page loads and browser sessions | MUST |
| F-07 | Checkout: customer name, phone, email, delivery address, order note, delivery method, payment choice | MUST |
| F-08 | Order confirmation page with order number and a copyable summary; confirmation message by email or WhatsApp | MUST |
| F-09 | Order tracking page using order number plus phone or email, showing current status and status history | MUST |
| F-10 | Custom order request form (item type, description, reference images, budget, needed-by date) creating a request visible in admin | MUST |
| F-11 | Contact page with real business contact details and enquiry form | MUST |
| F-12 | Static pages: About the craft, Shipping and Delivery, Returns and Refunds, Terms of Service, Privacy Policy | MUST |
| F-13 | Customer accounts with saved addresses and order history | COULD |
| F-14 | Wishlist | COULD |
| F-15 | Coupon codes | COULD |
| F-16 | "Ask the Seller About This Product" enquiry form prefilled with product name and ID, optional WhatsApp button when real number configured | MUST (implemented) |
| F-17 | Optional Meesho sales channel: per-product verified `https://` Meesho listing URL, configurable Meesho shop URL and homepage section | MUST (implemented, awaiting real URLs) |

### 2.2 Business management (admin)

| ID | Requirement | Priority |
|----|-------------|----------|
| A-01 | Secure administrator login only, no public registration to admin | MUST |
| A-02 | Product management: create, edit, publish or hide, archive products | MUST |
| A-03 | Product image upload with ordering and alt text, validation of type and size | MUST |
| A-04 | Category management | MUST |
| A-05 | Inventory: stock quantity per product, low-stock flag, stock decremented on confirmed order, restock action | MUST |
| A-06 | Order management: list, filter by status, view details, update status with timestamped history | MUST |
| A-07 | Customer list with order history and contact details | SHOULD |
| A-08 | Custom order requests: list, view, mark as contacted, quoted, converted to order or declined | MUST |
| A-09 | Manual order creation for custom or offline orders | SHOULD |
| A-10 | Basic analytics: orders and revenue by period, best selling products, order status counts, low stock list, pending custom requests | SHOULD |
| A-11 | Dashboard home with actionable counts (new orders, custom requests, low stock) | MUST |
| A-12 | Audit log of admin actions (who changed what and when) | SHOULD |
| A-13 | Export customers and orders to CSV | COULD |
| A-14 | Multiple admin users with roles | COULD |

### 2.3 Payments and notifications

| ID | Requirement | Priority |
|----|-------------|----------|
| P-01 | Online payment through an established provider's hosted checkout (for example Razorpay in India, Stripe internationally) with server side signature verification and webhook handling | SHOULD, when the owner has a business bank account and account approval |
| P-02 | Payment fallback before gateway approval: order placed as "awaiting payment" with owner sending a payment link or UPI request manually, then marking paid | MUST |
| P-03 | Never store card numbers, CVV or netbanking credentials | MUST |
| P-04 | Email notifications to owner (new order, new custom request) and customer (order received, status changed) | SHOULD |
| P-05 | WhatsApp or SMS notifications | COULD, depends on cost |

### 2.4 Non-functional requirements

| ID | Requirement |
|----|-------------|
| N-01 | Responsive and usable on mobile (primary traffic source), tablet and desktop |
| N-02 | Fast on mid-range mobile devices and slow networks; images optimised and lazy loaded |
| N-03 | Accessible: WCAG 2.1 AA target for contrast, keyboard use, focus states, labels, alt text |
| N-04 | Secure: see SECURITY.md |
| N-05 | Search engine discoverable: server rendered product pages, metadata, sitemap, structured data |
| N-06 | Recoverable: automated database backups |
| N-07 | Low operational cost; monthly running cost stated and approved before paid services are introduced |
| N-08 | Owner can run daily operations (product, stock, order status) without developer help |

## 3. Explicit non-goals for the first release

- Native mobile apps
- Multi-vendor marketplace
- Multi-currency, multi-language
- Own custom payment card processing
- Microservices, message queues, Kubernetes, database sharding
- Customer-to-customer features, reviews with moderation (reviews may be added later only if real)
- Automated shipping label integration, until real courier volume justifies it

## 4. First release cut (proposed Phase 4 and 5 scope)

Storefront: F-01 to F-12 and P-02 and P-04 owner email.
Admin: A-01 to A-07, A-09, A-11.
Everything else after launch, driven by real usage.

## 5. Open questions requiring the business owner's input

These block or shape final decisions. Answers are recorded here as they arrive.

### Brand and content

1. What is the business name, tagline if any, and is there a logo or preferred spelling?
2. What real contact details can be published (phone or WhatsApp number, email, Instagram link, city for shipping origin)?
3. What is the real story of the craft and the maker? One or two short paragraphs in her own words, to avoid invented copy.
4. Are there real product photos available now? Photos are the biggest content dependency. A photo shooting guide is a Phase 3 deliverable.
5. Does she have an existing catalogue list with names, descriptions and prices, or do we start with a few products only?

### Selling and delivery

6. Which country and regions does she sell and ship to? (Assumed India based on timezone, to be confirmed.)
7. What currency and what prices, including any making charge for customisation?
8. What is the lead time for made to order items and for custom orders?
9. What delivery methods and charges (courier, India Post, local pickup, local delivery)?
10. What are the real shipping, return, exchange and refund terms? Handmade and customised items often have different rules; these must be factual.
11. What is the order value range expected, and is cash on delivery wanted?

### Payments and operations

12. Does she have a business bank account and GST registration? This decides whether Razorpay or another gateway can be activated and whether GST invoices are needed.
13. Is the initial plan manual payment confirmation (UPI transfer plus owner verification) followed by gateway integration? Recommended yes.
14. Where does she currently take orders (Instagram, WhatsApp, in person)? How should the website fit into that workflow?
15. Who updates products and orders day to day: the sister or the developer? This decides how simple the admin must be.
16. What email address and WhatsApp number should receive order notifications?

### Legal

17. What is the legal seller name and the seller address that must appear on invoices and Terms of Service?
18. Does the business have a registered entity, or is it initially sold as an individual?

## 6. Assumptions used until answered

These are planning assumptions only and are tagged in code and docs where relevant.

- A-01: Selling in India, currency INR (INR formatting), English language only.
- A-02: Mobile first traffic, largely from Instagram and WhatsApp sharing.
- A-03: Order volume in the low tens per month at launch. Architecture must handle hundreds per month without change.
- A-04: One administrator account.
- A-05: Product count below 500 for the foreseeable future.
