import type { SupabaseClient } from "@supabase/supabase-js";

export type StorefrontProduct = {
  id: string;
  name: string;
  slug: string;
  price: number | null;
};

/**
 * Fetches real catalog products by slug and returns them in the same order
 * as `slugs` (Supabase's `.in()` does not guarantee row order). Price is the
 * lowest active variant's selling_price.
 */
export async function getProductsBySlug(
  supabase: SupabaseClient,
  slugs: string[]
): Promise<StorefrontProduct[]> {
  const { data } = await supabase
    .from("products")
    .select("id, name, slug, product_variants(selling_price, is_active)")
    .in("slug", slugs)
    .eq("status", "active");

  const bySlug = new Map(
    (data ?? []).map((row) => {
      const variants = (row.product_variants ?? []) as {
        selling_price: number;
        is_active: boolean;
      }[];
      const activePrices = variants
        .filter((v) => v.is_active)
        .map((v) => Number(v.selling_price));
      const price = activePrices.length > 0 ? Math.min(...activePrices) : null;
      return [row.slug, { id: row.id, name: row.name, slug: row.slug, price }];
    })
  );

  return slugs
    .map((slug) => bySlug.get(slug))
    .filter((p): p is StorefrontProduct => Boolean(p));
}
