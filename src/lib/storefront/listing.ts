import type { SupabaseClient } from "@supabase/supabase-js";
import { COMPARE_AT } from "./compare-at";

export type ListingProduct = {
  id: string;
  name: string;
  slug: string;
  categoryId: string | null;
  categoryName: string | null;
  price: number | null;
  compareAtPrice: number | null;
  /** Any active, sellable variant exists for this product. */
  inStock: boolean;
};

export type ListingCategory = {
  id: string;
  name: string;
  slug: string;
  /** Active product count, across the whole catalog (not the current filter scope). */
  count: number;
};

/** All categories with real active-product counts, for the filter sidebar
 * and the navbar's "In categories" search chips. */
export async function getCategoriesWithCounts(
  supabase: SupabaseClient
): Promise<ListingCategory[]> {
  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("id, name, slug, sort_order").order("sort_order"),
    supabase.from("products").select("category_id").eq("status", "active"),
  ]);

  const counts = new Map<string, number>();
  for (const row of products ?? []) {
    if (!row.category_id) continue;
    counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }

  return (categories ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    count: counts.get(c.id) ?? 0,
  }));
}

function mapRow(row: {
  id: string;
  name: string;
  slug: string;
  category_id: string | null;
  categories: { name: string } | { name: string }[] | null;
  product_variants: { selling_price: number; is_active: boolean }[] | null;
}): ListingProduct {
  const variants = row.product_variants ?? [];
  const activePrices = variants.filter((v) => v.is_active).map((v) => Number(v.selling_price));
  const price = activePrices.length > 0 ? Math.min(...activePrices) : null;
  const category = row.categories;
  const categoryName = Array.isArray(category) ? category[0]?.name ?? null : category?.name ?? null;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    categoryId: row.category_id,
    categoryName,
    price,
    compareAtPrice: COMPARE_AT[row.slug] ?? null,
    inStock: activePrices.length > 0,
  };
}

/** Active products within one category, for /category/[slug]. */
export async function getProductsByCategory(
  supabase: SupabaseClient,
  categoryId: string
): Promise<ListingProduct[]> {
  const { data } = await supabase
    .from("products")
    .select("id, name, slug, category_id, categories(name), product_variants(selling_price, is_active)")
    .eq("category_id", categoryId)
    .eq("status", "active");

  return (data ?? []).map(mapRow);
}

/** Active products matching a free-text query (name match), for /search. */
export async function searchProducts(
  supabase: SupabaseClient,
  query: string
): Promise<ListingProduct[]> {
  if (!query.trim()) return [];

  const { data } = await supabase
    .from("products")
    .select("id, name, slug, category_id, categories(name), product_variants(selling_price, is_active)")
    .ilike("name", `%${query.trim()}%`)
    .eq("status", "active");

  return (data ?? []).map(mapRow);
}
