<!-- QR SMART PRINT | Repository landing page -->
<p align="center">
  <img src="assets/repository-banner.svg" alt="QR SMART PRINT — Scan, Upload, Print" width="100%" />
</p>

<h1 align="center">QR SMART PRINT</h1>

<p align="center">
  <strong>Scan. Upload. Print.</strong><br/>
  A simpler digital order queue for local print shops.
</p>

<p align="center">
  <a href="https://qr-smart-print-virid.vercel.app/"><strong>🌐 Open live platform</strong></a>
  ·
  <a href="https://github.com/astarwork07-star/qr-smart-print/issues">Report an issue</a>
  ·
  <a href="https://github.com/astarwork07-star/qr-smart-print/pulls">Contribute</a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-Frontend-149ECA?style=flat-square&logo=react&logoColor=white"/>
  <img alt="Vite" src="https://img.shields.io/badge/Vite-Build-646CFF?style=flat-square&logo=vite&logoColor=white"/>
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?style=flat-square&logo=supabase&logoColor=white"/>
  <img alt="Vercel" src="https://img.shields.io/badge/Hosted_on-Vercel-111111?style=flat-square&logo=vercel&logoColor=white"/>
  <img alt="License" src="https://img.shields.io/badge/License-MIT-2563EB?style=flat-square"/>
</p>

---

## ✨ What is QR SMART PRINT?

QR SMART PRINT is a cloud-based, multi-shop printing platform built for photocopy centres, printing shops, cyber cafés, CSC centres and stationery stores.

Each shop gets its own QR code. Customers scan it, upload their documents and select print preferences from their phone. The shopkeeper receives the order in a live dashboard and handles printing manually with the shop's existing printer.

**No customer account. No WhatsApp file forwarding. No separate customer app installation.**

## 🔄 How it works

1. **Shop creates its workspace** and shares its unique QR code.
2. **Customer scans the QR code** using a phone camera.
3. **Customer uploads documents** and chooses the required print settings.
4. **A queue token is generated** so the customer can track the request.
5. **Shopkeeper manages the order** from the shop dashboard and prints using the existing printer.
6. **The customer checks the order status** using the tracking link.

## 🚀 Platform capabilities

| Area | Included capabilities |
| --- | --- |
| Shop workspaces | Individual shop accounts and isolated shop workspaces |
| QR ordering | Shop-specific QR code, upload link and printable poster |
| Customer uploads | PDF, JPG and PNG files; 1–3 files per order, up to 15 MB per original file |
| Print preferences | Copies, colour or black-and-white, paper size and single- or double-sided |
| Order queue | Daily shop-specific queue token, live dashboard and status updates |
| Customer tracking | Order status page without creating an account |
| Shop controls | Document access, order actions, sound alerts and shop settings |
| Document handling | Customer-side and shop-side document editing, private storage and scheduled retention |

## 🛡️ Privacy and security

Customer documents can contain sensitive information. The platform is designed to keep those files private.

- Supabase Storage uses a private bucket.
- Short-lived signed links control document access.
- Server-side validation checks incoming uploads.
- Supabase Row Level Security (RLS) supports shop-to-shop data isolation.
- Scheduled cleanup removes documents according to the configured retention policy.
- Never place service-role keys, private credentials or customer documents in the repository.

Security depends on correct backend configuration and deployment. Review the security documentation and test tenant isolation before handling real customer documents.

## 🧰 Technology

- **Frontend:** React, TypeScript and Vite
- **Backend:** Supabase Auth, PostgreSQL, Storage, Realtime and Edge Functions
- **Hosting:** Vercel
- **Source control and automation:** GitHub and GitHub Actions

The project is designed around free-tier services and a **₹0 software budget target**. Provider free-tier limits apply. Paid services, upgrades and APIs should not be enabled without explicit approval.

## 📁 Repository map

```text
qr-smart-print/
├── apps/
│   └── web/                  # Customer portal and shop dashboard
├── supabase/
│   ├── migrations/           # Database schema, RLS and storage policies
│   └── functions/            # Server-side order and admin functions
├── shared/                   # Shared application constants and utilities
├── tests/                    # Automated tests
├── docs/                     # Product, setup and deployment documentation
├── assets/
│   └── repository-banner.svg # GitHub README banner
├── .github/
│   └── workflows/            # CI and Android build automation
├── .env.example              # Environment variable template
└── package.json              # Workspace scripts and dependencies
```

## ⚙️ Run locally

### Requirements

- Node.js 20 or newer
- npm
- A Supabase project for a connected backend

### 1. Clone the repository

```bash
git clone https://github.com/astarwork07-star/qr-smart-print.git
cd qr-smart-print
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Copy `.env.example` to `.env` in the repository root and add your Supabase project URL and publishable/anon key:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Use only the browser-safe publishable/anon key in frontend configuration. **Never use a Supabase service-role key in the web app.**

### 4. Start the web app

```bash
npm run dev:web
```

Open the local Vite URL shown in your terminal (normally `http://localhost:5173`).

> Before applying database migrations or Edge Functions to a hosted project, review the deployment guide and confirm that you are targeting the intended Supabase project.

## 📚 Documentation

- [Project roadmap and requirements](docs/QR-SMART-PRINT-ROADMAP.md)
- [Netlify deployment notes](docs/NETLIFY-DEPLOYMENT.md)

See the `docs/` directory for additional project documentation.

## 🧪 Quality checks

Run the checks available in the repository before submitting changes:

```bash
npm test
npm run typecheck
```

If you change database policies or Edge Functions, include relevant authorization and tenant-isolation tests.

## 🗺️ Roadmap

The roadmap is maintained alongside the product requirements. Priority areas include:

- End-to-end testing of the complete customer-to-shop order journey
- Cross-shop access and file-isolation verification
- Document retention and deletion verification
- PWA installation and mobile usability checks
- Platform administrator access and operational checks

## 🤝 Contributing

Suggestions and bug reports are welcome.

1. Open an issue describing the problem or proposed improvement.
2. Create a focused branch for your change.
3. Keep changes scoped and avoid committing secrets or real customer files.
4. Run the relevant tests and type checks.
5. Open a pull request with a clear summary and test results.

## 📄 Licence

This repository is distributed under the MIT licence. See [LICENSE](LICENSE) for the full terms and copyright notice.

---

<p align="center">
  <strong>Built with care by STARK TECH</strong><br/>
  <sub>QR SMART PRINT · Scan. Upload. Print.</sub>
</p>
