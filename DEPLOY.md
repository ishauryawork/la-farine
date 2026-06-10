# La Farine Bakery — Deployment Guide

## Prerequisites

- Node.js 18+
- Netlify CLI (`npm install -g netlify-cli`)
- Supabase project (hosted or local)
- Razorpay account (test + live keys)
- Resend account (API key)

## 1. Environment Variables

Set these in Netlify Dashboard → Site → Environment variables:

| Variable | Source | Server-side? |
|---|---|---|
| `SUPABASE_URL` | Supabase Dashboard → Settings → API | Yes |
| `SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Settings → API | Yes |
| `RAZORPAY_KEY_ID` | Razorpay Dashboard → Settings → API Keys | Yes |
| `RAZORPAY_KEY_SECRET` | Razorplay Dashboard → Settings → API Keys | Yes |
| `RESEND_API_KEY` | Resend Dashboard → API Keys | Yes |
| `ADMIN_EMAIL` | Admin notification email (fallback: hello@lafarine.in) | Yes |
| `SITE_URL` | Your deployed Netlify URL | Yes |

**Never commit `.env` to version control.**

## 2. Supabase Setup

```bash
# If using local dev
supabase db reset

# If deploying to hosted Supabase
# Run migrations via Supabase Dashboard SQL Editor
# Files: supabase/migrations/202406030001_create_tables.sql
#        supabase/migrations/202406030002_rls_policies.sql
#        supabase/migrations/202406030003_admin_guard.sql

# Seed data
# Run: supabase/seed.sql
```

## 3. Local Development

```bash
# Install dependencies
npm install

# Build the frontend
npx vite build

# Start Netlify dev server (serves functions + static)
netlify dev
```

Site will be available at `http://localhost:8888`.

## 4. Deploy to Netlify

```bash
# Option A: CLI deploy
netlify deploy --prod

# Option B: Git-based deploy (push to main branch)
git push origin main
```

Netlify will:
1. Run `npx vite build`
2. Serve `la-farine-html/` as static files
3. Deploy `netlify/functions/` as serverless functions

## 5. Razorpay Setup

1. Create account at https://razorpay.com
2. Get API keys from Dashboard → Settings → API Keys
3. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in Netlify env vars
4. Configure webhook URL: `https://lafarine.in/api/webhook`
5. Webhook events: `payment.captured`, `payment.failed`
6. Idempotency is handled via `razorpay_payment_id` in `payments-webhook.js`

### Razorpay Webhooks

In Razorpay Dashboard → Settings → Webhooks, add:

- URL: `https://lafarine.in/api/webhook`
- Events:
  - `payment.captured`
  - `payment.failed`

Note: `payments-webhook.js` already handles these events. Idempotency is already implemented.

## 6. Resend Setup

1. Create account at https://resend.com
2. Get API key from Dashboard → API Keys
3. Set `RESEND_API_KEY` in Netlify env vars
4. Verify your sending domain (or use `onboarding@resend.dev` for testing)

## 7. Post-Deploy Checklist

- [ ] Verify all pages load correctly
- [ ] Test login/signup flow
- [ ] Test cart → checkout → payment flow (Razorpay test mode)
- [ ] Verify order confirmation email sends
- [ ] Verify admin dashboard loads
- [ ] Test admin CRUD operations
- [ ] Check mobile responsiveness
- [ ] Run Lighthouse audit
- [ ] Verify 404 page works
- [ ] Test Razorpay webhook (payment.captured)

## 8. Going Live

1. Switch Razorpay from test to live keys
2. Update `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in Netlify
3. Update `SITE_URL` to production URL
4. Verify Resend domain is verified for production emails
5. Enable Supabase RLS policies (already enabled by default)
