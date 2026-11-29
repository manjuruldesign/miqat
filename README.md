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
- `profiles` — links to `auth.users`; `role` is `admin` or `staff`. New signups are
  **not** staff by default — promote manually:
  ```sql
  update public.profiles set role = 'admin' where id = '<user-uuid>';
  ```

Anonymous visitors can only read `status = 'active'` products/categories/variants.
Everything else requires `profiles.role in ('admin','staff')`.

## Not done yet (deliberately deferred)

- Payment gateway (bKash/Nagad/SSLCommerz) — no checkout flow yet
- Product image upload (Cloudflare R2 or Supabase Storage)
- Order creation flow on the storefront (cart, checkout)
- Seed data / first admin user
- Domain + Cloudflare DNS

Per the MIQAT brief: this scaffold exists so infra is ready, not as a signal
to skip the "validate demand before building the full storefront" stage.
