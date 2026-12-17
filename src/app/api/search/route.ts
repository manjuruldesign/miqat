import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { visibleRows } from "@/lib/storefront/hidden-categories";
import { demoMatches, withDemoWatches } from "@/lib/storefront/demo-watches";
import { COMPARE_AT } from "@/lib/storefront/compare-at";
import { applyOffer, fetchOfferEnds } from "@/lib/storefront/offers";
import { enCategory } from "@/lib/storefront/category-name";

export type SearchResultProduct = {
  id: string;
  name: string;
  slug: string;
  categoryName: string | null;
  description: string | null;
  price: number | null;
  compareAtPrice: number | null;
};

export type SearchCategoryHit = { name: string; slug: string; count: number };

type Row = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  compare_at_price: number | null;
  categories: { name: string; slug: string } | { name: string; slug: string }[] | null;
  product_variants: { selling_price: number; is_active: boolean }[] | null;
};

/** Storefront search-as-you-type endpoint (Figma "Search (typing)" panel).
 * Matches product names and descriptions; returns the top 6 plus per-category counts. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().slice(0, 80);
  if (!q) return NextResponse.json({ results: [], count: 0, categories: [] });

  // Strip characters that have meaning inside PostgREST or() filters.
  const safe = q.replace(/[,()*%\\]/g, " ").trim();
  if (!safe) return NextResponse.json({ results: [], count: 0, categories: [] });

  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("id, name, slug, description, compare_at_price, categories(name, slug), product_variants(selling_price, is_active)")
    .or(`name.ilike.%${safe}%,description.ilike.%${safe}%`)
    .eq("status", "active")
    .limit(60);

  const rows = visibleRows(withDemoWatches((data ?? []) as Row[], demoMatches(safe)));
  // Name matches first, then description-only matches.
  const lower = safe.toLowerCase();
  rows.sort((a, b) => Number(!a.name.toLowerCase().includes(lower)) - Number(!b.name.toLowerCase().includes(lower)));

  const cat = (r: Row) => (Array.isArray(r.categories) ? r.categories[0] ?? null : r.categories);
  const counts = new Map<string, SearchCategoryHit>();
  for (const r of rows) {
    const c = cat(r);
    if (!c) continue;
    const hit = counts.get(c.slug) ?? { name: c.name, slug: c.slug, count: 0 };
    hit.count += 1;
    counts.set(c.slug, hit);
  }

  const top = rows.slice(0, 6);
  const offerEnds = await fetchOfferEnds(supabase, top.map((r) => r.slug));
  const results: SearchResultProduct[] = top.map((r) => {
    const prices = (r.product_variants ?? []).filter((v) => v.is_active).map((v) => Number(v.selling_price));
    const offer = applyOffer(
      prices.length ? Math.min(...prices) : null,
      r.compare_at_price != null ? Number(r.compare_at_price) : COMPARE_AT[r.slug] ?? null,
      offerEnds[r.slug],
    );
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      categoryName: enCategory(cat(r)?.name ?? null),
      description: r.description,
      price: offer.price,
      compareAtPrice: offer.compareAt,
    };
  });

  return NextResponse.json({
    results,
    count: rows.length,
    categories: [...counts.values()].sort((a, b) => b.count - a.count),
  });
}
