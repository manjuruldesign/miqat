import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";

export type ProductStatus = "draft" | "active" | "archived";

export interface ProductListRow {
  id: string;
  name: string;
  slug: string;
  status: ProductStatus;
  categoryName: string | null;
  variantCount: number;
  activeVariantCount: number;
  minPrice: number | null;
  maxPrice: number | null;
  stockOnHand: number;
}

export interface ProductListFilters {
  search?: string;
  status?: ProductStatus | "all";
  categoryId?: string | "all";
}

/**
 * Product list with category name, variant/price summary and stock on hand
 * (sum of remaining_quantity across every inventory batch for every variant)
 * — all computed from live rows, nothing hardcoded, per the brief's own rule.
 */
export async function listProducts(filters: ProductListFilters = {}): Promise<{
  rows: ProductListRow[];
  error: string | null;
}> {
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select(
      `id, name, slug, status,
       categories ( name ),
       product_variants ( id, selling_price, is_active,
         inventory_batches ( remaining_quantity ) )`
    )
    .order("created_at", { ascending: false });

  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }
  if (filters.categoryId && filters.categoryId !== "all") {
    query = query.eq("category_id", filters.categoryId);
  }
  if (filters.search?.trim()) {
    query = query.ilike("name", `%${filters.search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) return { rows: [], error: error.message };

  type Row = {
    id: string;
    name: string;
    slug: string;
    status: string;
    categories: { name: string } | { name: string }[] | null;
    product_variants: {
      id: string;
      selling_price: number;
      is_active: boolean;
      inventory_batches: { remaining_quantity: number }[] | null;
    }[];
  };

  const rows: ProductListRow[] = ((data ?? []) as unknown as Row[]).map((p) => {
    const variants = p.product_variants ?? [];
    const prices = variants.map((v) => Number(v.selling_price));
    const stockOnHand = variants.reduce(
      (sum, v) => sum + (v.inventory_batches ?? []).reduce((s, b) => s + b.remaining_quantity, 0),
      0
    );
    const category = Array.isArray(p.categories) ? p.categories[0] : p.categories;

    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      status: p.status as ProductStatus,
      categoryName: category?.name ?? null,
      variantCount: variants.length,
      activeVariantCount: variants.filter((v) => v.is_active).length,
      minPrice: prices.length ? Math.min(...prices) : null,
      maxPrice: prices.length ? Math.max(...prices) : null,
      stockOnHand,
    };
  });

  return { rows, error: null };
}

export async function listCategories(): Promise<{
  rows: Tables<"categories">[];
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("*").order("sort_order");
  return { rows: data ?? [], error: error?.message ?? null };
}

export interface ProductVariantInput {
  id?: string;
  sku_code: string;
  variant_label: string | null;
  selling_price: number;
  reorder_threshold: number;
  is_active: boolean;
}

export interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: ProductStatus;
  category_id: string | null;
  variants: ProductVariantInput[];
}

export async function getProductDetail(id: string): Promise<{
  product: ProductDetail | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, description, status, category_id, product_variants ( id, sku_code, variant_label, selling_price, reorder_threshold, is_active )")
    .eq("id", id)
    .maybeSingle();

  if (error) return { product: null, error: error.message };
  if (!data) return { product: null, error: null };

  return {
    product: {
      id: data.id,
      name: data.name,
      slug: data.slug,
      description: data.description,
      status: data.status as ProductStatus,
      category_id: data.category_id,
      variants: (data.product_variants ?? []).map((v) => ({
        id: v.id,
        sku_code: v.sku_code,
        variant_label: v.variant_label,
        selling_price: Number(v.selling_price),
        reorder_threshold: v.reorder_threshold,
        is_active: v.is_active,
      })),
    },
    error: null,
  };
}
