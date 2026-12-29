# Netlify deployment

QR SMART PRINT uses a root npm workspace with the Vite application in `apps/web`.
The repository-root `netlify.toml` contains the build and SPA routing configuration.

## Connect the GitHub repository

1. In Netlify, choose **Add new project → Import an existing project**.
2. Connect GitHub and select `astarwork07-star/qr-smart-print`.
3. Set the production branch to `master` only when the release is approved. For development testing, use `qr-smart-print-dev` as the branch to deploy or enable branch deploys.
4. Keep the base directory at the repository root (leave it blank).
5. Netlify should read the build settings from `netlify.toml`:
   - Build command: `npm run build:web`
   - Publish directory: `apps/web/dist`
   - Node.js: `22`

## Environment variables

Add these variables in **Site configuration → Environment variables** for the relevant deploy contexts:

- `VITE_SUPABASE_URL` — the Supabase project URL.
- `VITE_SUPABASE_ANON_KEY` — the Supabase publishable/anon browser key.

Do not add the Supabase service-role key to the frontend or expose it in a `VITE_*` variable. Edge Function secrets remain configured in Supabase, not Netlify.

## Current development preview

The development preview is already published at https://qr-smart-print-app.netlify.app/. The owner has confirmed that the homepage and dashboard load. The full customer-to-shopkeeper order journey is still pending verification.

For future deploys, check:

- The homepage loads.
- Direct navigation and refresh work on `/dashboard`, `/platform-admin`, and a customer shop route.
- Shop registration and sign-in work.
- Customer upload, queue status, and shopkeeper queue updates work.
- Supabase Storage signed document access works.

The earlier Vercel project remains an optional fallback. Do not merge the development branch into `master` or switch production DNS as part of preview testing.

## Free-plan usage

Netlify's free plan is credit-based. Preview deploys and production deploys have different credit treatment, and build/usage limits still apply. Check the current Netlify usage page before enabling frequent production deployments. This configuration does not imply unlimited builds or hosting.


## Install on Android and Windows

The web app includes an installable PWA manifest and app icons. After the Netlify site is available over HTTPS:

- **Android:** open the site in Chrome → menu (⋮) → **Install app** (or **Add to Home screen**) → confirm.
- **Windows 10/11:** open the site in Edge or Chrome → choose the **Install** icon in the address bar or **Install QR SMART PRINT** from the browser menu.

This is one cloud app installed through the browser, not a native APK or EXE. It requires internet access and continues to use the same Supabase backend. Printing remains manual.

See [WEB-APP-INSTALL.md](WEB-APP-INSTALL.md) for the end-user installation guide.
