# QR SMART PRINT

**Scan. Upload. Print.** A cloud-only print-order platform for print shops, photocopy shops, cyber cafés, CSC centres and stationery shops.

Customers scan a shop-specific QR code, upload documents and select print settings. Shopkeepers use a browser dashboard to manage the live queue, open documents and print manually with their existing printer.

> **Development status:** foundation in progress. The inherited PrintMonk code is an upstream starting point, not a finished SaaS product. This fork is being adapted for self-service multi-shop registration, cloud dashboard workflows and strict tenant isolation.

## Product decisions

- Cloud-only application; no desktop companion or automatic printer integration.
- Customer accounts are not required.
- Shopkeepers register, create a shop workspace and receive a unique QR upload URL.
- Shop data and customer documents must be isolated between tenants.
- React + Vite frontend; Supabase Auth, PostgreSQL, Storage, Realtime and Edge Functions.
- Vercel hosting; GitHub source control.
- Start on free tiers. No paid APIs or service upgrades without explicit approval.

## Current implementation

- Existing customer portal routes: `/s/:shopId` and `/j/:jobId#token`.
- New shopkeeper entry route: `/dashboard`.
- Shopkeeper email/password sign-up and sign-in using a dedicated persistent Supabase client.
- Initial shop workspace creation.
- Live order list with Realtime refresh and 15-second polling fallback.
- Shop accepting-orders toggle.
- Customer-selectable 10/30/60-minute document retention, enforced from the database clock.
- Atomic three-digit queue tokens allocated per shop and India business day (001–999; no same-day reuse).
- Customer status page displays the queue number and a live expiry countdown; status details remain protected by the secret job token.
- Order status actions: pending → printing → printed.
- Short-lived signed document links for the authenticated shop owner, subject to Storage RLS.

**Hosted development environment (29 Dec 2026):** the Free-tier Supabase project is provisioned in Mumbai, the repository migrations are applied, and `create-job`, `submit-job` and `cleanup` are active. A Vault-backed pg_cron cleanup job is configured and a manual cleanup invocation returned HTTP 200. The Vercel preview is deployed from `qr-smart-print-dev`. This is a development preview, not a production release. Auth email delivery/site redirects and Razorpay billing are not configured yet.

## Next development phases

1. Adapt customer uploads to the product specification (PDF/JPG/PNG, 1–3 files, 15 MB each) and ensure all-file cleanup.
2. Finish dashboard actions (reject, delete, filters, sound alerts) and shop QR/poster management.
3. Configure Supabase Auth Site URL, allowed redirects and production SMTP.
4. Add platform-owner admin tools, tenant suspension and monthly usage controls.
5. Complete end-to-end multi-shop isolation, upload, cleanup and print workflow tests.
6. Configure billing only after payment-provider credentials and plans are supplied.
7. Promote the tested release from preview to production.

## Repository structure

- `apps/web`: React + Vite web application.
- `supabase/migrations`: PostgreSQL schema, RLS and Storage policies.
- `supabase/functions`: server-side Edge Functions.
- `shared`: shared app constants.
- `tests`: unit and database-oriented tests.
- `docs/QR-SMART-PRINT-ROADMAP.md`: full product requirements and acceptance criteria.

## Local development

Requirements: Node.js 20+ and npm.

```bash
npm ci
```

Create a root `.env` file using `.env.example` and set:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Then run:

```bash
npm run dev:web
```

The Vite server starts at `http://localhost:5173`.

For a local Supabase stack, install the Supabase CLI and Docker, then use the commands documented in the Supabase CLI reference and the project's Supabase configuration. Review migrations before applying them to any hosted project.

## Vercel deployment

The Vite app is configured in `apps/web/vercel.json`. Configure Vercel with the app root/build settings documented in that file and add the two public Supabase environment variables above. Add the deployed dashboard URL to Supabase Auth's allowed redirect URLs for email confirmation.

Never expose a Supabase service-role key in browser code. Never commit `.env`, private credentials or customer documents.

## Licence

This repository retains the upstream PrintMonk MIT licence and copyright notice. See [LICENSE](LICENSE). When redistributing substantial upstream-derived source, keep the required licence and attribution notice.
