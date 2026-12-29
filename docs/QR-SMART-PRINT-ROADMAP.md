# QR SMART PRINT

A cloud-only, multi-shop SaaS platform for print shops, photocopy shops, cyber cafés, CSC centres and stationery shops.

## Current implementation status (29 Dec 2026)

- Shopkeeper queue actions, filters, sorting and optional sound alerts are implemented.
- Each shop dashboard now shows its public upload URL, QR preview, copy-link action and printable A4 poster.
- A restricted platform administration route and server-side allow-list are implemented. The first administrator still requires explicit allow-list bootstrap; see [Platform admin setup](PLATFORM-ADMIN-SETUP.md).
- Shop suspension blocks new customer orders without deleting shop data or changing the owner's accepting-orders preference.
- Netlify preview is published at https://qr-smart-print-app.netlify.app/; the owner confirmed the homepage and dashboard load. The complete customer-to-shopkeeper order journey is still awaiting a real test.
- Customer-facing price estimates, UPI payment prompts and payment claims have been removed. Monthly plan quotas and subscription RPC access are disabled. Public RPCs now return null for legacy price/UPI/payment fields; legacy database columns remain temporarily to avoid destructive changes.
- Supabase migration `20261229115547` is applied. Updated `create-job` v3, `submit-job` v2 and `platform-admin` v2 Edge Functions are active.
- Latest GitHub web CI passed: 280 tests across 19 files, production web build, typecheck and PWA ZIP packaging/upload.
- First downloadable GitHub preview release published: [v0.1.0-preview.135](https://github.com/astarwork07-star/qr-smart-print/releases/tag/v0.1.0-preview.135). The ZIP is a PWA web build, not an APK or EXE.
- QR PNG generation currently uses the free QR Server image endpoint and sends it only the public shop URL.
- Marketing pages and SEO metadata have been rewritten for the cloud-only browser product; outdated Windows installer, silent/automatic printing, UPI payment and old Vercel-domain claims were removed.
- Added PWA manifest and 192/512 app icons so the hosted HTTPS website can be installed from Android Chrome and Windows Chrome/Edge; it remains one cloud web app, not separate APK/EXE builds.
- Added GitHub Actions packaging for a downloadable web-preview ZIP and gated versioned GitHub prereleases; release publication occurs only for an explicitly marked preview commit after tests, web build and typecheck succeed.

**Product direction:** customers scan a shop-specific QR code, upload documents and select print options. Shopkeepers manage the live queue in a browser dashboard, download documents and print manually using their existing printers.

## Confirmed product decisions

- Cloud-only web application. No Windows desktop companion and no automatic printer integration.
- Shopkeepers register and manage their own shop accounts.
- Each shop receives an isolated customer upload URL and QR code.
- Customers do not need an account.
- Frontend: React + Vite (reusing the PrintMonk web foundation).
- Backend: Supabase Auth, PostgreSQL, Storage, Realtime and Edge Functions.
- Deployment: Netlify for frontend hosting (preview first); Supabase remains the backend.
- Source control: GitHub.
- Start on free tiers; no paid APIs or upgrades without explicit approval.
- Keep the upstream MIT licence and copyright notices when reusing PrintMonk code.

## Customer portal

- Access through a unique shop URL / QR code.
- Accept PDF, JPG and PNG.
- 1–3 files per order, maximum 15 MB per file.
- Print choices: copies (default 1), B&W/colour, A4/Legal, single/double-sided.
- Optional note.
- Select automatic document retention: 10 minutes, 30 minutes (default), or 1 hour.
- Generate a short 3-digit shop queue token.
- Show live status: pending, printing, done or rejected, plus expiry countdown.
- Customer journey: scan → upload → select options → submit → follow token/status → collect prints.

## Shopkeeper dashboard

- Overview: today's orders, pending, printing, completed, rejected/expired and recent activity.
- Live order queue with token, file details, options, notes, expiry and submission time.
- Actions: open/download document, mark printing, mark done, reject and delete immediately.
- Filters and sorting; new-order sound with mute control.
- Shop profile, logo/contact details and accepting-orders toggle.
- Shop-specific URL, QR code and printable A4 QR poster.
- Browser-based manual printing only.

## Multi-shop SaaS and administration

- Email/password registration and email verification.
- Shop profile creation, unique shop ID and QR route.
- Each shop can access only its own orders and files.
- Platform owner admin panel: list shops, suspend/reactivate accounts and inspect order counts; search and richer non-financial usage analytics remain future work.

## Security and privacy requirements

- Private Supabase Storage bucket; never make customer documents public.
- Short-lived signed download URLs.
- Server-side validation of file type, actual content, file size and retention.
- Enforce expiry before issuing document access; cleanup permanently removes expired files.
- Shop-level storage paths and strict tenant isolation.
- Supabase Row Level Security (RLS) on every tenant-owned table.
- Never expose the Supabase service-role key in browser code.
- Atomic server-side 3-digit token generation, unique per shop and India business day (001–999); never generate queue tokens solely in the browser.
- Database-enforced 10/30/60-minute retention for new orders; expiry is calculated from the database clock.
- Do not log customer document names or document contents unnecessarily.

## Live data model

- `shops`: shop identity, owner, profile details and accepting/suspension state.
- `print_jobs`: order metadata, print options, status, queue token and retention metadata.
- `daily_counters`: atomic per-shop daily token counter.
- `platform_admins`: restricted platform administrator allow-list.
- `cleanup_runs`: operational cleanup history.
- `billing_events` and `shop_daily_totals` are legacy tables retained temporarily; they are not used by the current cloud customer/order interface.
- Customer PDFs are stored in the private `jobs` Storage bucket.

Keep the existing `shops` and `print_jobs` schema. Any future schema changes must be additive, reviewed and tested rather than blindly replacing or renaming tables.

## Explicitly out of scope for the product roadmap

- Subscription plans, billing, payment collection and payment-provider integration.
- Customer-facing print-price estimates, UPI payment links, payment claims or payment-status tracking.
- Free/Pro plans, monthly order quotas and subscription-based order blocking.
- Automatic printer control or a desktop companion.
- Customer payment gateway.

Printing payments are arranged directly between the customer and shopkeeper at the counter, outside QR SMART PRINT. Existing legacy billing database objects are retained temporarily for migration safety; the web customer/order flow does not use them.
- PDF page counting and automatic print pricing.
- Customer accounts.
- AI document processing.
- Native mobile applications.
- Multi-branch and complex staff management.

## Delivery phases

1. **Baseline and architecture audit:** verify fork, licence, routes, dependencies, data model, RLS, functions and web deployment. Identify all desktop-only coupling.
2. **Cloud-only foundation:** keep the web portal; create a clean browser shop dashboard and route structure; remove desktop runtime requirements only after checking shared dependencies.
3. **Supabase SaaS foundation:** profiles, shop onboarding, memberships, RLS, private Storage and environment configuration.
4. **Customer upload:** shop QR routing, multi-file upload, print settings, notes, retention choice and submission.
5. **Queue and dashboard:** atomic daily 3-digit tokens, Realtime queue, browser document access and manual status actions.
6. **Privacy and cleanup:** enforce 10/30/60-minute retention and verified permanent deletion.
7. **Platform admin:** shop management, suspension and basic platform activity metrics; no plan or usage-quota enforcement.
8. **Release hardening:** tenant-isolation tests, upload/expiry tests, accessibility, error handling and Netlify production deployment.

## First-release acceptance criteria

- A new shop can register and create its own shop without manual SQL intervention.
- Every shop has a unique QR code and upload URL.
- Customers can upload valid files and obtain a queue token.
- Orders appear only in the correct shop dashboard.
- A shopkeeper can open/download and manually print documents.
- Tokens cannot collide for the same shop/day and stop safely at 999.
- Each order supports up to three valid files, each within 15 MB.
- Expired documents become inaccessible and are permanently removed.
- One shop cannot read, update or download another shop's records/documents.
- The platform administrator can manage shops.
- Production deployment passes a documented end-to-end test.
- The HTTPS web app can be installed as a PWA on Android and Windows; its GitHub release ZIP is clearly labelled as a web build, not a native installer.

## Development safety rules

- Work on `qr-smart-print-dev`, not directly on `master`.
- Preserve the upstream MIT licence and copyright.
- Keep the original PrintMonk baseline intact for comparison.
- Never deploy schema changes to production before reviewing the migration and RLS policies.
- Never commit `.env`, private keys, service-role credentials or customer documents.
- Start with free tiers and disclose relevant quotas/limitations.


## Deployment migration note

- Netlify configuration is provided in the repository root `netlify.toml`.
- Netlify preview is published at https://qr-smart-print-app.netlify.app/ and basic loading/dashboard checks have been confirmed by the owner.
- See [Netlify deployment](NETLIFY-DEPLOYMENT.md) for GitHub import, build settings and environment variables.
- Vercel remains an optional fallback. The Netlify preview is not a production release; `master` and the production domain remain untouched.
