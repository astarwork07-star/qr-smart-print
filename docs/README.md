# QR SMART PRINT documentation

This folder contains the current documentation for the cloud-only QR SMART PRINT application. The authoritative product scope and release acceptance criteria are in [QR SMART PRINT roadmap](QR-SMART-PRINT-ROADMAP.md).

| Document | Purpose |
|---|---|
| [Product guide](02-product-guide.md) | Shop setup, customer uploads, queue management, document editing and PWA installation |
| [Architecture and security](03-architecture-and-security.md) | Supabase architecture, tenant isolation, private document access and retention |
| [Operating model and roadmap](04-business-model-and-roadmap.md) | No-billing decision, ₹0 software budget principles and development order |
| [Platform admin setup](PLATFORM-ADMIN-SETUP.md) | Safely bootstrap the first platform administrator |
| [Netlify deployment](NETLIFY-DEPLOYMENT.md) | Connect the development branch and configure public Supabase browser variables |
| [Android and Windows installation](WEB-APP-INSTALL.md) | Install the PWA from the hosted HTTPS website |
| [Operations runbook](operations/RUNBOOK.md) | Backup, restore, monitoring, incidents, retention and secrets |
| [Pre-deployment checklist](operations/PRE-DEPLOY-CHECKLIST.md) | Review and verify backend changes before deployment |

## Historical reference material

- [Problem and market research](01-problem-and-market.md) contains earlier market research and a superseded PrintMonk product concept. It is not the current feature specification.
- Files in [product/](product/) are historical PrintMonk planning notes. They may describe desktop printing, payments, subscriptions or other ideas that are not part of QR SMART PRINT's current scope.
- Older Vercel and Hostinger deployment guides are retained for reference only. The current development preview is hosted on Netlify.

Do not implement features from historical documents unless they are explicitly added to the current QR SMART PRINT roadmap.
