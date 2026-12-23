# SECURITY

Last updated: 2026-12-23
Status: policy established in Phase 2, controls implemented and tested in Phase 5 and Phase 7

This file lists the threats relevant to a small e-commerce site and the control chosen for each. "Phase" is when the control is implemented or verified.

## 1. Authentication and authorization

- Admin only login at `/admin/login`. No public registration, no password reset by email link until transactional email is live; initial password set by a script run locally by the operator, using Argon2id hashing.
- Session cookies: `HttpOnly`, `Secure`, `SameSite=Lax`, opaque random token (32 bytes) stored hashed in `admin_sessions`, absolute expiry (for example 8 hours idle, 7 days max). Session invalidated on logout, password change and "sign out everywhere".
- Every admin server action and route handler checks the session server side. Middleware redirect is convenience only, never the sole check.
- Login throttling: per account lockout after repeated failures, per IP rate limit, constant time password verify, generic error message. All login failures written to audit log.
- Future multiple admins: role field, least privilege.

## 2. Input validation

- Every boundary (server action, route handler, form) validates with Zod: type, length, format, allowed enum values. Reject unknown fields.
- Never trust price, totals, stock, status or user role sent from the browser. Recalculate and re-authorise on the server.
- File uploads: admin only, signed upload to Cloudinary with allowed formats (jpg, png, webp), max size (for example 8 MB), image content check, no SVG uploads (script risk), no user-supplied filenames used on disk.

## 3. Injection

- SQL injection: Drizzle parameterised queries only. Any `sql` raw fragment uses bound placeholders. Code review rule: no string concatenation into SQL.
- XSS: React escapes output by default. Rich text product descriptions sanitised with a maintained allowlist sanitizer (for example DOMPurify on server with jsdom, or store as plain text with paragraph breaks). No `dangerouslySetInnerHTML` without sanitising. Content Security Policy header in Phase 7 as defence in depth.
- Header injection in email: validate email and never place raw user input in headers.

## 4. CSRF and request forgery

- Server actions in Next.js are protected against cross site requests by the framework's origin check. Additional `SameSite=Lax` cookie setting.
- Payment webhook is not CSRF relevant; it is verified by HMAC signature using the provider secret over the raw request body, with timestamp tolerance, then idempotency by event id.
- Any custom route handler that mutates state and is called from client code verifies `Origin` or a double submit token.

## 5. Sessions, secrets, configuration

- Secrets in environment variables only, never committed. `.env.example` lists names without values. `.gitignore` covers `.env*`.
- Environment variables validated with Zod at startup, fail fast on missing values.
- Server only secrets never exposed through `NEXT_PUBLIC_`.
- Separate credentials for development, preview and production.

## 6. Payments and customer data

- No card numbers, CVV, expiry or netbanking credentials are collected, transmitted or stored by this application. Razorpay hosted checkout handles them. Our database stores provider ids, amount, status only.
- Customer personal data minimised: name, phone, optional email, delivery address, order history. No marketing use without explicit opt in.
- Personal data not written to application logs. IP addresses stored only as salted hash where needed for rate limiting and sessions.
- Data deletion request: owner can delete or anonymise a customer record in admin (keeps order financial record with personal fields replaced where law allows). Process documented in Privacy Policy.
- Privacy Policy and Terms of Service written with the owner's real business details before launch. They are not legal advice; the owner should have them reviewed if the business grows.

## 7. Abuse and rate limiting

| Endpoint | Limit (starting values, tuned in Phase 7) |
|----------|--------------------------------------------|
| Admin login | 5 failed per 15 minutes per IP and per account |
| Checkout submit | 10 per 10 minutes per IP |
| Contact and custom request | 5 per hour per IP |
| Order tracking lookup | 20 per 10 minutes per IP |
| Webhook | Signature check first; idempotency prevents replay side effects |

- Honeypot field on public forms plus rate limit; Cloudflare Turnstile (free) as optional addition if spam appears.
- Order tracking returns minimal data and uses both order number and matching phone or email.

## 8. Transport and headers

- HTTPS only, HSTS in production.
- Headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'`, `Permissions-Policy` minimal, Content-Security-Policy tuned to Next.js, Cloudinary, Razorpay checkout script domains and self hosted fonts.
- Cookies secure and httpOnly as above.

## 9. Reliability, logging and monitoring

- Structured logs (pino or built in logger) with request id, level, route, duration; no PII.
- Audit log for admin actions (product changes, order status changes, logins, settings).
- Error tracking (Sentry free tier optional) for unhandled exceptions.
- Health endpoint `/api/health`.
- Database: automated backups, weekly offsite dump, restore tested before launch.
- Error pages do not leak stack traces or SQL in production.
- Payment and email calls wrapped with short timeout and bounded retries; failures recorded and order still saved in a recoverable state.

## 10. Dependency and supply chain

- Minimal dependency list. Before adding a package check maintenance activity, last release date, licence, known vulnerabilities and install size.
- Lockfile committed. `npm audit` run before each release.
- Automated dependency update PRs (Dependabot) enabled on the repository.

## 11. Security checklist for each phase

- Phase 3: env validation, security headers baseline, .gitignore, no secrets in repo.
- Phase 5: admin auth, session, rate limit, audit log, upload validation.
- Phase 6: webhook signature verification, idempotency, no card data, payment state tests.
- Phase 7: OWASP top 10 walkthrough, dependency audit, header check, backup restore test, pen style manual review of admin actions, incident contact note.

## 12. Out of scope / limitations to state honestly

- No dedicated security operations or 24/7 monitoring at this budget. The owner should enable provider alerts.
- Free tiers have limits and may change; terms re-checked at signup.
- No guarantee against determined attackers; controls above are standard baseline for a small store.
