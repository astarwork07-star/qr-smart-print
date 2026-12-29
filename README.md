# QR SMART PRINT

**Scan. Upload. Print.** A cloud-only, multi-shop QR printing platform for photocopy shops, printing shops, cyber cafés, CSC centres and stationery shops.

Customers scan a shop-specific QR code, upload documents and choose print settings. Shopkeepers manage a live browser queue, open the documents and print manually using their existing printer.

## Agreed product scope

- Cloud-only web application. No Windows desktop companion or automatic printer control.
- Installable PWA for Android and Windows browsers; not a native APK or EXE.
- Shopkeeper email/password accounts and independent shop workspaces.
- No customer account required.
- Shop-specific QR code, upload URL and printable A4 poster.
- Customer uploads: 1–3 PDF/JPG/PNG files, maximum 15 MB per original file.
- Print options: copies, black-and-white/colour, paper and single/double-sided printing.
- Optional customer instructions and 10/30/60-minute document retention.
- Three-digit per-shop daily queue token and customer status tracking.
- Shopkeeper dashboard with live queue, status actions, document access, sound alerts and shop settings.
- PDF/photo editing for customers before submission and shopkeepers from the dashboard.
- Private Supabase Storage, short-lived signed links, server-side validation, RLS tenant isolation and scheduled deletion.
- No customer payment processing, UPI links, automatic price estimates, subscription plans, billing or monthly order quotas. Customers arrange payment directly with the shopkeeper outside this application.

## Technology

- Frontend: React + Vite.
- Backend: Supabase Auth, PostgreSQL, Storage, Realtime and Edge Functions.
- Hosting: Netlify.
- Source and release workflow: GitHub.

We are targeting a ₹0 software budget and free tiers. Hosting and database free-tier limits still apply. No paid upgrades or APIs without explicit approval.

## Current development status — 29 December 2026

- Repository: `astarwork07-star/qr-smart-print`.
- Active branch: `qr-smart-print-dev`; draft PR #1 remains open.
- Netlify preview: https://qr-smart-print-app.netlify.app/
- The owner confirmed the homepage and dashboard load. A real customer-to-shopkeeper order test is still pending.
- First GitHub preview release published: [v0.1.0-preview.135](https://github.com/astarwork07-star/qr-smart-print/releases/tag/v0.1.0-preview.135). Download [the PWA web ZIP](https://github.com/astarwork07-star/qr-smart-print/releases/download/v0.1.0-preview.135/qr-smart-print-web-preview.zip); it is not an APK or EXE.
- Supabase project is provisioned in Mumbai. The `jobs` Storage bucket is private and restricted to PDF uploads.
- Active Supabase functions: `create-job`, `submit-job`, `cleanup` and `platform-admin`.
- The no-payment/no-quota cleanup is committed and deployed to the development backend. Supabase migration `20261229115547` is applied; public price/UPI/payment values are redacted, and customer payment-claim plus plan/quota RPC access is revoked.
- Updated Edge Functions are active: `create-job` v3, `submit-job` v2 and `platform-admin` v2; `cleanup` v1 remains active.
- Platform administrator allow-list currently has no configured account. Bootstrap must be completed before the admin panel can be used.
- Latest GitHub CI passed: 280 tests across 19 files, production web build, TypeScript checks, PWA ZIP packaging/upload and the legacy Rust test job.
- Production is untouched: no merge to `master`, no production release and no production DNS change.

## Next development order

1. Test one complete order: shop setup → QR scan → upload → queue token → dashboard → print status → customer tracking.
2. Test two independent shops and verify cross-shop data/file isolation.
3. Verify document editing, expiry, permanent deletion, admin suspension and PWA installation.
4. Bootstrap the first platform administrator and verify restricted admin access.
5. Publish a versioned GitHub PWA/web ZIP prerelease only after end-to-end and security checks pass.

## Repository structure

- `apps/web`: React + Vite application.
- `supabase/migrations`: database schema, RLS, Storage and RPC migrations.
- `supabase/functions`: server-side Edge Functions.
- `shared`: shared application constants.
- `tests`: unit, authorization and database migration tests.
- `docs/QR-SMART-PRINT-ROADMAP.md`: current product requirements and acceptance criteria.

## Local development

Requirements: Node.js 20+ and npm.

```bash
npm ci
```

Create a root `.env` from `.env.example`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Start the web application:

```bash
npm run dev:web
```

The Vite server starts at `http://localhost:5173`.

Review database migrations before applying them to any hosted project. Never expose a Supabase service-role key in browser code or commit private credentials or customer documents.

## Netlify and PWA releases

The repository-root `netlify.toml` configures the Vite build. Follow [Netlify deployment](docs/NETLIFY-DEPLOYMENT.md).

After the HTTPS website is published:
- Android users can install the PWA from Chrome.
- Windows users can install it from Chrome or Edge.

GitHub Actions creates a downloadable web preview ZIP after tests, the production build and typecheck pass. A versioned prerelease is published only for an approved development commit marked `[publish-preview]`. The ZIP contains the static web application; it is not an APK or EXE.

## Licence

This repository retains the upstream PrintMonk MIT licence and copyright notice. See [LICENSE](LICENSE).
