# Platform administrator setup

The platform administration page is available at `/platform-admin`. It uses Supabase Auth, but a normal shopkeeper account is not automatically an administrator.

## Grant the first administrator

The current Supabase project has no configured platform administrator yet.

1. Create and confirm the account that should own platform administration at `/dashboard`.
2. Open the Supabase SQL Editor for the QR SMART PRINT project.
3. Replace the email below with the exact email address used for that account and run:

```sql
insert into public.platform_admins (user_id)
select id
from auth.users
where lower(email) = lower('YOUR_ADMIN_EMAIL')
on conflict (user_id) do nothing;
```

4. Sign in at `/platform-admin` using that account.

Only a trusted project administrator using the Supabase SQL Editor or service role should add or remove administrator records. Authenticated users can read only their own membership row. Never grant platform access using editable user metadata or a browser-side flag.

## Shop suspension

Platform administrators can suspend or reactivate a shop. Suspension blocks new customer orders while preserving the shop account, settings and existing order records. Reactivation restores the shop's previous accepting-orders preference.

The platform-admin Edge Function validates the caller's access token and checks the server-side `platform_admins` allow-list before performing privileged operations. The panel manages shops and service access only; it does not manage subscriptions, billing or plans. A suspended shop can also be permanently deleted: the administrator must type the exact shop ID and confirm a second time. Deletion removes the shop's uploaded objects, print jobs, daily counters, daily statistics and shop-specific legacy billing events. The shop owner's Supabase Auth account is intentionally preserved, so any other shops or platform-admin membership owned by that user remain unaffected. If storage removal fails, the shop remains suspended and its database records are retained so deletion can be retried.
