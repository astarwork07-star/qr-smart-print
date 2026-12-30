# Install QR SMART PRINT on Android and Windows

QR SMART PRINT is a cloud web application delivered as an installable Progressive Web App (PWA). It is not a separate Android APK or Windows EXE. Both platforms use the same hosted application and Supabase backend.

## Current hosted preview

Open the development preview at https://qr-smart-print-app.netlify.app/. This is a testing deployment, not the production release.

## Android

1. Open the deployed QR SMART PRINT HTTPS website in Google Chrome.
2. Sign in or open the customer/shop page you need.
3. Open Chrome's three-dot menu.
4. Tap **Install app** (or **Add to Home screen**, depending on Chrome version).
5. Confirm. QR SMART PRINT appears on the home screen and opens in its own app window.

## Windows 10/11

1. Open the deployed QR SMART PRINT HTTPS website in Microsoft Edge or Google Chrome.
2. Look for the **Install** icon in the address bar, or open the browser menu and choose **Install QR SMART PRINT**.
3. Confirm installation. Launch it from the Start menu.

## Important

- Installation requires a deployed HTTPS website. A GitHub source ZIP is not an Android APK or Windows installer.
- The app requires an internet connection because shop accounts, orders and documents use Supabase.
- Printing remains manual through the printer software already installed on the shop computer.
- The PWA does not cache private customer documents for offline use.
- The same shop account and data are available on Android and Windows after signing in.
- When the hosted website is updated, the installed PWA receives the new version through the browser.

## Current GitHub preview release

The first preview release is available: [QR SMART PRINT v0.1.0-preview.135](https://github.com/astarwork07-star/qr-smart-print/releases/tag/v0.1.0-preview.135). Download the [web preview ZIP](https://github.com/astarwork07-star/qr-smart-print/releases/download/v0.1.0-preview.135/qr-smart-print-web-preview.zip). It contains the static PWA build and this installation guide; it is not an APK or EXE.

## GitHub downloads

The development branch's **CI** workflow builds a downloadable web preview ZIP. After CI succeeds, open **Actions → CI → the latest successful run → Artifacts** and download `qr-smart-print-web-preview`.

A versioned prerelease can be published under **Releases** by marking an approved development-branch commit with `[publish-preview]` in its commit message. The same CI run publishes a versioned prerelease only after tests, the web build and typecheck succeed. The release ZIP contains the static website build and this guide; it is not a native installer. The release workflow runs tests and the production web build before creating the release.

## Self-hosting

For a working deployment, build the website with:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Configure those public browser values in the hosting provider's build environment. Never use a Supabase service-role key in the browser or a `VITE_*` variable. Follow [Netlify deployment](NETLIFY-DEPLOYMENT.md) for the preview hosting setup.
