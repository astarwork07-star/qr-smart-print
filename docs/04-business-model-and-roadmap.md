# QR SMART PRINT — Operating model and roadmap

## 1. Current operating model

QR SMART PRINT is being developed as a cloud-only tool for independent print shops, photocopy shops, cyber cafés, CSC centres and stationery shops.

The initial release focuses on reliable order intake and queue management:
- Each shop has its own account, workspace, QR URL and order queue.
- Customers upload documents without creating accounts.
- Shopkeepers manually open and print orders using their existing equipment.
- Customer files are private and automatically deleted according to the selected retention period.

## 2. No billing or payment system in the initial product

The current product has:
- No Free/Pro subscription plans.
- No monthly order quotas or plan-based blocking.
- No Razorpay or other subscription billing.
- No customer UPI links or payment claims.
- No automatic print-price estimates or customer payment gateway.

Customers and shopkeepers arrange payment directly outside QR SMART PRINT. Any future monetization decision requires a separate product decision; it is not part of the current development roadmap.

Legacy database objects inherited from PrintMonk are retained temporarily to avoid destructive changes. They are not used by the current web customer/order flow, and client access is being disabled where appropriate.

## 3. Cost and infrastructure principles

- Target software budget: ₹0.
- Use Supabase Free and Netlify Free while their limits are sufficient.
- GitHub is used for source control, CI and downloadable PWA/web build artifacts.
- No paid APIs, service upgrades or custom paid services without explicit approval.
- Free tiers have quotas and operational limits; do not describe them as unlimited.

## 4. Current development sequence

1. Stabilize the existing code and pass automated tests, typecheck and production build.
2. Apply the reviewed Supabase migration and deploy the updated customer Edge Functions.
3. Test the complete customer-to-shopkeeper order flow on the Netlify preview.
4. Test tenant isolation with at least two independent shop accounts.
5. Verify PDF editing, private document access, expiry, permanent deletion and cleanup.
6. Verify platform administrator allow-list, shop suspension and reactivation.
7. Verify Android and Windows PWA installation and prepare a versioned GitHub prerelease.
8. Complete production-readiness review and obtain explicit approval before any production deployment.

## 5. Release acceptance criteria

The first public release is ready only when:
- A shopkeeper can register and create a shop without manual database intervention.
- A shop receives a unique QR code and customer upload URL.
- Customers can submit valid files and receive a unique queue token.
- Orders appear only in the correct shop's dashboard.
- Shopkeepers can open and manually print documents.
- Customers can track order status.
- Expired documents become inaccessible and are permanently deleted.
- Two shops cannot access each other's orders or files.
- Platform administration is protected by a server-side allow-list.
- CI, production build and typecheck pass.
- Netlify preview has passed real end-to-end testing.
- Production is deployed only after explicit approval.
