# Deployment Guide & Free Hosting Comparison

Architecture kept unchanged: **Next.js 16 (App Router) + Neon PostgreSQL + Supabase Storage**.

## 1. Free Hosting Provider Comparison (Commercial E-Commerce)

| Provider | Commercial Use on Free Plan? | Next.js 16 SSR / Actions / API | Key Free Limits | Cold Starts / Sleep | Verdict |
|---|---|---|---|---|---|
| **Netlify Free** | **Yes (explicitly permitted)** | Yes (via Netlify Next.js runtime) | 300 unified credits/month (~15 credits/deploy, ~20 credits/GB bandwidth, ~2 credits/10k requests, ~10 credits/GB-hr serverless compute). Hard cap: pauses until reset, no surprise bill. | Fast serverless cold starts; no 15-min sleep screen | **Recommended** |
| **Cloudflare Workers Free** | **Yes** | Yes via `@opennextjs/cloudflare` (extra adapter config required) | 100k req/day, **10 ms CPU/request**, 128 MB RAM, 50 subrequests/req. Unlimited static egress. | Very fast edge start; complex SSR/QR/scrypt pages risk hitting 10 ms CPU wall (Error 1102) | Strong runner-up if upgrading to Workers Paid ($5/mo) |
| **Vercel Hobby** | **No (prohibited)** | Native | Personal / non-commercial use only; deploying an e-commerce store risks pause/suspension. | Fast | **Not eligible** (requires Pro $20/mo) |
| **Render Free** | Not intended for production | Yes (Docker / Node server) | 750 instance hrs/month, 512 MB RAM, 5 GB bandwidth/mo, ephemeral disk. Free Postgres expires in 30 days (not used since we keep Neon). | **Sleeps after 15 min idle** with 12–50s browser loading page | Poor customer UX |

## 2. Recommendation: **Netlify Free**

Netlify Free is the best genuinely free option for **soulmade handcrafted gifts** because:
- **Commercial e-commerce is explicitly allowed** on the Free plan.
- Full support for Next.js 16 Server Components, Server Actions, API routes, HTTPS, custom domains, and server-side env secrets.
- No 15-minute sleep interstitial page (unlike Render Free) and no 10 ms CPU cap (unlike Cloudflare Workers Free, where `scrypt` password hashing + SSR + QR generation could hit Error 1102).
- Hard credit ceiling protects you from surprise charges.
- **Upgrade path when traffic grows:** Netlify Personal ($9/mo) or Cloudflare Workers Paid ($5/mo).

## 3. Environment Variable Checklist (Set in Host Dashboard — Never Commit)

| Variable | Required | Scope | Notes |
|---|---|---|---|
| `DATABASE_URL` | **Yes** | Server | Neon PostgreSQL pooled connection string |
| `SUPABASE_URL` | **Yes** | Server | `https://<project-ref>.supabase.co` (NO `/rest/v1`) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Yes** | Server only | Never expose via `NEXT_PUBLIC_` |
| `SUPABASE_STORAGE_BUCKET` | **Yes** | Server | `product-images` |
| `AUTH_SECRET` | **Yes** | Server | 32+ random hex chars |
| `NEXT_PUBLIC_SITE_URL` | **Yes** | Public | Your live `https://` URL (no trailing slash) |
| `RESEND_API_KEY` | Optional | Server | Owner order emails |
| `EMAIL_FROM` | Optional | Server | Verified sender email |
| `ORDER_NOTIFICATION_EMAIL` | Optional | Server | Fallback owner notification email |
| `WHATSAPP_ACCESS_TOKEN` | Optional | Server | Official WhatsApp Business Cloud API |
| `WHATSAPP_PHONE_NUMBER_ID` | Optional | Server | Official WhatsApp Business Cloud API |
| `WHATSAPP_OWNER_TO` | Optional | Server | Fallback owner WhatsApp number |
| `WHATSAPP_TEMPLATE_NAME` | Optional | Server | Approved Meta message template name |
| `WHATSAPP_TEMPLATE_LANG` | Optional | Server | Default `en_US` |

Note: On Netlify, **do not** store local uploads to `public/uploads/` (ephemeral filesystem). Supabase Storage is already verified and configured as the primary upload target.

## 4. Remaining Manual Steps (Require Owner Approval)

1. Push the repository to GitHub (confirm `.env.local` is ignored by `.gitignore`).
2. Connect the GitHub repo in Netlify (Free tier) and paste the server environment variables above.
3. Verify the first production deploy URL, HTTPS, `/admin/login`, product image uploads, desktop QR code, mobile UPI app redirect, and COD order creation.
4. Set real merchant UPI ID, payee name, and WhatsApp number in `/admin/settings`.
