import type { SupabaseClient } from "@supabase/supabase-js";
import { COMPARE_AT } from "./compare-at";
import { visibleRows } from "./hidden-categories";
import { withDemoWatches } from "./demo-watches";
import { applyOffer, fetchOfferEnds } from "./offers";
import { productImages } from "./product-content";
import { CUSTOM_PRINT_CATEGORIES } from "./custom-frames-shared";

/** Short labels used across the navbar, footer and filters. */
export const CATEGORY_LABEL: Record<string, string> = {
  panjabi: "Panjabi",
  watches: "Watches",
  attar: "Attar",
  "gift-box": "Gift box",
};

export const CATEGORY_IMAGE: Record<string, string> = {
  panjabi: "/home/categories/fashion.png",
  watches: "/home/categories/watches.png",
  attar: "/home/categories/fragrance.png",
  "gift-box": "/home/categories/gifts.png",
};


/** "Shop by moment" keys (used in ?moment=) — same groupings as the homepage moments. */
export const MOMENTS = ["jumuah", "eid", "wedding", "gifting", "everyday"] as const;
export type Moment = (typeof MOMENTS)[number];
export const MOMENT_LABEL: Record<Moment, string> = {
  jumuah: "Jumu'ah",
  eid: "Eid",
  wedding: "Wedding & nikah",
  gifting: "Gifting",
  everyday: "Everyday",
};

function momentsFor(slug: string, cat: string | null): Moment[] {
  const m = new Set<Moment>();
  const has = (...words: string[]) => words.some((w) => slug.includes(w));
  const gift = cat === "gift-box" || slug.endsWith("-bundle") || has("gift");
  if (cat === "panjabi" || cat === "attar" || cat === "watches") m.add("jumuah");
  if (cat === "panjabi" || cat === "attar" || cat === "watches" || gift) m.add("eid");
  if (gift || cat === "watches" || has("nikah", "wedding", "groom")) m.add("wedding");
  if (gift || cat === "watches" || cat === "attar") m.add("gifting");
  if (cat === "watches" || cat === "attar") m.add("everyday");
  return [...m];
}

/** "Featured" order (Figma 4371:12721); anything not listed follows in catalog order. */
const FEATURED = [
  "poedagar-p930-steel",
  "poedagar-821-steel-black",
  "poedagar-908-leather-white",
  "laurette-9111-steel-grey",
  "charcoal-everyday-panjabi",
  "miqat-classic-steel",
  "oud-al-layl-attar-6ml",
  "signature-gift-box",
  "cream-everyday-panjabi",
  "miqat-heritage-leather",
  "fresh-attar-daytime",
  "the-fragrance-duo-bundle",
  "minimalist-field-watch",
];
const rank = (slug: string) => {
  const i = FEATURED.indexOf(slug);
  return i === -1 ? FEATURED.length : i;
};

export type ShopProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  categorySlug: string | null;
  categoryLabel: string | null;
  price: number | null;
  compareAt: number | null;
  /** Launch offer end time while the offer runs (badge shows), else null. */
  offerEndsAt: string | null;
  image: string | null;
  inStock: boolean;
  isBundle: boolean;
  readyToGift: boolean;
  moments: Moment[];
  createdAt: string;
  /** Labels of the active variants, e.g. "Brown leather". */
  variantLabels: string[];
};

type Row = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  categories: { name: string; slug: string } | { name: string; slug: string }[] | null;
  product_variants: { selling_price: number; is_active: boolean; variant_label: string | null }[] | null;
  compare_at_price: number | null;
  product_images: { url: string; sort_order: number | null }[] | null;
};

/** The cover photo uploaded in admin (lowest sort_order), if any. */
export function coverImage(images: { url: string; sort_order: number | null }[] | null | undefined) {
  if (!images?.length) return null;
  return [...images].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))[0].url;
}

/** The whole active catalog — small enough to filter in the browser. */
export async function getShopCatalog(supabase: SupabaseClient): Promise<ShopProduct[]> {
  const offers = fetchOfferEnds(supabase);
  const { data } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, created_at, compare_at_price, categories(name, slug), product_variants(selling_price, is_active, variant_label), product_images(url, sort_order)"
    )
    .eq("status", "active")
    .order("created_at", { ascending: true });

  // Frame and nikahnama designs are ordered from their own pages with names or couple details, not added to the bag.
  const isPrint = (r: Row) => CUSTOM_PRINT_CATEGORIES.includes((Array.isArray(r.categories) ? r.categories[0] : r.categories)?.slug ?? "");
  const rows = visibleRows(withDemoWatches((data ?? []) as Row[])).filter((r) => !isPrint(r)).sort((a, b) => rank(a.slug) - rank(b.slug));
  const offerEnds = await offers;
  return rows.map((r) => {
    const c = Array.isArray(r.categories) ? r.categories[0] : r.categories;
    const prices = (r.product_variants ?? []).filter((v) => v.is_active).map((v) => Number(v.selling_price));
    const offer = applyOffer(
      prices.length ? Math.min(...prices) : null,
      r.compare_at_price != null ? Number(r.compare_at_price) : COMPARE_AT[r.slug] ?? null,
      offerEnds[r.slug],
    );
    const price = offer.price;
    const cat = c?.slug ?? null;
    const isBundle = r.slug.endsWith("-bundle");
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description ?? "",
      categorySlug: cat,
      categoryLabel: cat ? CATEGORY_LABEL[cat] ?? c?.name ?? null : null,
      price,
      compareAt: offer.compareAt,
      offerEndsAt: offer.offerEndsAt,
      image:
        coverImage(r.product_images) ??
        productImages(r.slug, [])[0] ??
        (cat ? CATEGORY_IMAGE[cat] ?? null : null),
      inStock: prices.length > 0,
      isBundle,
      readyToGift: isBundle || cat === "gift-box",
      moments: momentsFor(r.slug, cat),
      createdAt: r.created_at,
      variantLabels: (r.product_variants ?? []).filter((v) => v.is_active && v.variant_label).map((v) => v.variant_label as string),
    };
  });
}
