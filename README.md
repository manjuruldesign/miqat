# MIQAT

Islamic lifestyle ecommerce storefront + admin, for the Bangladesh market.

## Stack

- **Next.js 16** (App Router, TypeScript, Tailwind v4)
- **Supabase** — Postgres, Auth, Storage (project: `miqat`, region `ap-south-1`)
- **Vercel** — hosting/CI
- **Cloudflare** — DNS + R2 (product images) + Turnstile, once a domain is set

## Local setup

```bash
npm install
cp .env.example .env.local   # fill in Supabase URL + publishable key
npm run dev
```

First admin user already exists (`hellomanjurul@gmail.com`, `profiles.role = 'admin'`) — sign in with it at `/admin/login`. The database also has sample catalog/order data seeded (2 watches + a book, a supplier, 2 customers, 2 orders) so the dashboard and list pages aren't empty while real data comes in.

## Structure

- `src/app/` — public storefront (currently a category list from `categories`)
- `src/app/admin/` — staff-only dashboard, gated by Supabase Auth + `profiles.role`
  - `/admin/products`, `/admin/orders`, `/admin/inventory` — read-only tables for now
- `src/lib/supabase/` — browser/server/middleware Supabase clients + generated `database.types.ts`

## Database

Schema (`public` schema, RLS on everywhere):

- `categories`, `products`, `product_images`, `product_variants` — catalog
- `suppliers`, `inventory_batches` — purchasing + landed-cost tracking per batch
  (`landed_unit_cost` is a generated column: supplier cost + freight/duties/other
  allocated per unit — matches the brief's "don't treat supplier price as final cost" rule)
- `customers`, `orders`, `order_items` — sales
- `profiles` — links to `auth.users`; `role` is `admin` or `staff` (`staff` by
  column default). There's no public signup flow and no trigger that creates
  a `profiles` row on signup, so a new staff account only exists once someone
  with dashboard/service-role access creates the `auth.users` row **and**
  inserts its `profiles` row — there's no RLS `INSERT` policy on `profiles`,
  by design, so this can't happen through the app itself. Promote to admin:
  ```sql
  update public.profiles set role = 'admin' where id = '<user-uuid>';
  ```

Anonymous visitors can only read `status = 'active'` products/categories/variants.
Everything else requires `profiles.role in ('admin','staff')`, enforced through
the `is_staff()` helper (`SECURITY DEFINER`, used inside RLS policies only —
it's marked `@omit` so PostgREST doesn't expose it as a public RPC endpoint).

### Known, accepted advisor warning

`supabase.get_advisors` will keep flagging `is_staff()` as "callable by
anon/authenticated" — that's the grant RLS itself depends on (policies run
as the querying role, so revoking `EXECUTE` would break every `is_staff()`
policy for everyone, staff included). The `@omit` comment removes it from
the actual exposed API surface; the linter just doesn't account for that
directive. Leave this one alone rather than "fixing" it.

### Still manual (not scriptable here)

- **Leaked password protection** (Supabase Auth → Policies → Password
  Security) — toggle it on in the dashboard; it's an Auth-service setting,
  not something a SQL migration can reach.

## Not done yet (deliberately deferred)

- Payment gateway (bKash/Nagad/SSLCommerz) — no checkout flow yet
- Product image upload (Cloudflare R2 or Supabase Storage)
- Order creation flow on the storefront (cart, checkout)
- Domain + Cloudflare DNS
- Local Supabase migration tracking (`supabase/migrations/`) — the two
  schema migrations and the seed/RPC-visibility migrations below all exist
  only on the remote `miqat` project, applied via the Supabase MCP tools;
  nothing is version-controlled in this repo yet. Worth `supabase link` +
  `supabase db pull` before the schema sees much more change, so history
  isn't only readable from the dashboard.

Per the MIQAT brief: this scaffold exists so infra is ready, not as a signal
to skip the "validate demand before building the full storefront" stage.
