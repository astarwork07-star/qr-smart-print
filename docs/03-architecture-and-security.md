# QR SMART PRINT — Architecture and security

This document describes the current cloud-only application. Old PrintMonk desktop, UPI and subscription architecture is not part of the current product.

## 1. Architecture

```text
Customer phone / Shopkeeper browser
              |
        HTTPS website
              |
       Netlify (React + Vite PWA)
              |
           Supabase
       /       |        \
    Auth    PostgreSQL   Storage
             |            |
        RLS + RPCs    Private jobs bucket
             |
        Edge Functions
      /       |        \
 create-job submit-job cleanup
             |
       platform-admin
```

- **Frontend:** React + Vite.
- **Hosting:** Netlify.
- **Authentication:** Supabase Auth for shopkeepers and platform administrators. Customers do not create accounts.
- **Database:** Supabase PostgreSQL.
- **Authorization:** Row Level Security (RLS), token-gated customer RPCs and server-side validation.
- **Files:** private Supabase Storage.
- **Live queue:** Supabase Realtime with polling fallback.
- **Server operations:** Supabase Edge Functions for order creation, submission, cleanup and restricted platform administration.
- **Source control:** GitHub.

## 2. Tenant isolation

A shop is a tenant. A shopkeeper's authenticated identity is associated with their shop ownership.

- Shop owners can read and update only permitted fields on their own shop.
- Shop owners can access only their own print jobs.
- Customer documents are never made public.
- Public shop lookup returns only the information needed to open the correct customer page.
- Customer status lookup requires the secret token associated with the job.
- Platform administrator actions require a server-side allow-list check. A shopkeeper cannot grant themselves administrator access.

Frontend filtering is not a security boundary. RLS and server-side checks enforce access.

## 3. Customer upload and order flow

1. The customer opens the public shop page using its QR URL.
2. The customer selects eligible files and print options.
3. The customer portal requests an order through `create-job`.
4. The server validates the shop, upload constraints, retention and rate limits; it allocates the queue token in PostgreSQL.
5. Files are uploaded to the private Storage bucket.
6. `submit-job` validates the uploaded document and finalizes the job.
7. The shopkeeper sees the order through the authenticated dashboard and Realtime updates.
8. The customer checks status using the token-gated status endpoint.

The service-role key is used only by trusted server-side functions. It must never be included in browser code or a `VITE_*` variable.

## 4. Document security and retention

- The `jobs` Storage bucket is private.
- Upload type and size are validated on the server.
- Customer originals are limited to PDF, JPG and PNG, up to 15 MB each.
- Shopkeepers receive short-lived signed download links after authorization.
- The database calculates expiry using its own clock.
- Expired documents are denied access even before the cleanup task physically deletes them.
- A scheduled cleanup process permanently removes expired Storage objects and records cleanup outcomes.
- Manual deletion is available to the owning shopkeeper, subject to RLS.

## 5. Public endpoints

The public customer experience is deliberately narrow:
- Shop lookup returns the shop name, whether it accepts orders and its live state.
- Job status lookup requires the job ID and its secret token.
- Customers receive no direct table access to private shop or job records.
- Customer payment-claim and subscription/quota RPCs are not part of the product and are being disabled.

## 6. Platform administration

The `/platform-admin` interface calls the `platform-admin` Edge Function. The function verifies the user's Supabase session and checks `platform_admins` before using service-role access.

Supported operations:
- List registered shops and order counts.
- Suspend a shop.
- Reactivate a shop.

Suspension blocks new customer orders but does not delete existing shop or order data. No subscription or plan management is provided.

The first platform administrator must be explicitly added to the allow-list. See [Platform admin setup](PLATFORM-ADMIN-SETUP.md).

## 7. Out of scope

- UPI links or customer payment processing.
- Automatic print-price estimates.
- Subscription plans, billing webhooks or monthly order quotas.
- Automatic printer control or a Windows desktop companion.
- Customer accounts.
- Native Android APK or Windows EXE.
- AI document processing.

## 8. Deployment safety

- Netlify hosts the development preview from the development branch.
- Supabase migrations and Edge Function deployments are separate backend operations.
- The Supabase deployment workflow is manual and requires an explicit confirmation phrase.
- Do not merge to `master`, publish a production release or change production DNS during preview testing.
- Review migrations and CI results before applying hosted database changes.
