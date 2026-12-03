import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { COMPARE_AT } from "@/lib/storefront/compare-at";

export type SearchResultProduct = {
  id: string;
  name: string;
  slug: string;
  categoryName: string | null;
  price: number | null;
  compareAtPrice: number | null;
};

/** Storefront search-as-you-type endpoint. Real catalog query (ilike on name),
 * no mock data — matches the Figma "Search (typing)" panel contents. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

  if (!q) {
    return NextResponse.json({ results: [], count: 0 });
  }

  const supabase = await createClient();

  const { data, count } = await supabase
    .from("products")
    .select(
      "id, name, slug, categories(name), product_variants(selling_price, is_active)",
      { count: "exact" }
    )
    .ilike("name", `%${q}%`)
    .eq("status", "active")
    .limit(6);

  const results: SearchResultProduct[] = (data ?? []).map((row) => {
    const variants = (row.product_variants ?? []) as {
      selling_price: number;
      is_active: boolean;
    }[];
    const activePrices = variants
      .filter((v) => v.is_active)
      .map((v) => Number(v.selling_price));
    const price = activePrices.length > 0 ? Math.min(...activePrices) : null;
    const category = row.categories as { name: string } | { name: string }[] | null;
    const categoryName = Array.isArray(category) ? category[0]?.name ?? null : category?.name ?? null;

    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      categoryName,
      price,
      compareAtPrice: COMPARE_AT[row.slug] ?? null,
    };
  });

  return NextResponse.json({ results, count: count ?? results.length });
}
