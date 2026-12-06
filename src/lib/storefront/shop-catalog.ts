import type { SupabaseClient } from "@supabase/supabase-js";
import { COMPARE_AT } from "./compare-at";
import { productImages } from "./product-content";

/** Short labels used across the navbar, footer and filters. */
export const CATEGORY_LABEL: Record<string, string> = {
  "islamic-books": "Books",
  watches: "Watches",
  foods: "Foods",
  "panjabi-clothing": "Fashion",
  "attar-fragrances": "Fragrance",
  "islamic-gifts": "Gift items",
  "home-lifestyle": "Home & prayer",
};

const CATEGORY_IMAGE: Record<string, string> = {
  "islamic-books": "/home/categories/books.png",
  watches: "/home/categories/watches.png",
  foods: "/home/categories/foods.png",
  "panjabi-clothing": "/home/categories/fashion.png",
  "attar-fragrances": "/home/categories/fragrance.png",
  "islamic-gifts": "/home/categories/gifts.png",
};

const PICK_IMAGE: Record<string, string> = {
  "the-seekers-journal": "/home/picks/the-seekers-journal.png",
  "raw-sundarbans-honey-500g": "/home/picks/raw-sundarbans-honey-500g.png",
  "velvet-prayer-mat-maroon": "/home/picks/velvet-prayer-mat-maroon.png",
};

export const MOMENTS = ["Jumu’ah", "Ramadan", "Gifting", "Daily reading", "Iftar table"] as const;
export type Moment = (typeof MOMENTS)[number];

/** Which "Shop by moment" chips a product belongs to — same groupings as the homepage moments. */
function momentsFor(slug: string, cat: string | null): Moment[] {
  const m = new Set<Moment>();
  const has = (...words: string[]) => words.some((w) => slug.includes(w));
  if (cat === "panjabi-clothing" || cat === "attar-fragrances" || cat === "watches" || has("prayer-cap", "prayer-mat"))
    m.add("Jumu’ah");
  if (cat === "islamic-books" || has("tasbih", "journal", "dates", "ramadan", "prayer-mat")) m.add("Ramadan");
  if (cat === "islamic-gifts" || slug.endsWith("-bundle") || has("gift")) m.add("Gifting");
  if (cat === "islamic-books" && !slug.endsWith("-bundle")) m.add("Daily reading");
  if (cat === "foods" || has("iftar", "dates", "honey")) m.add("Iftar table");
  return [...m];
}

/** "Featured" order (Figma 4371:12721); anything not listed follows in catalog order. */
const FEATURED = [
  "the-seekers-journal",
  "oud-al-layl-attar-6ml",
  "charcoal-everyday-panjabi",
  "minimalist-field-watch",
  "medjool-dates-1kg",
  "classic-reading-set-3-books",
  "raw-sundarbans-honey-500g",
  "cream-everyday-panjabi",
  "velvet-prayer-mat-maroon",
  "wooden-tasbih-33-beads",
  "signature-gift-box",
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
  image: string | null;
  inStock: boolean;
  isBundle: boolean;
  readyToGift: boolean;
  moments: Moment[];
  createdAt: string;
};

type Row = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  categories: { name: string; slug: string } | { name: string; slug: string }[] | null;
  product_variants: { selling_price: number; is_active: boolean }[] | null;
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
  const { data } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, created_at, compare_at_price, categories(name, slug), product_variants(selling_price, is_active), product_images(url, sort_order)"
    )
    .eq("status", "active")
    .order("created_at", { ascending: true });

  const rows = ((data ?? []) as Row[]).slice().sort((a, b) => rank(a.slug) - rank(b.slug));
  return rows.map((r) => {
    const c = Array.isArray(r.categories) ? r.categories[0] : r.categories;
    const prices = (r.product_variants ?? []).filter((v) => v.is_active).map((v) => Number(v.selling_price));
    const price = prices.length ? Math.min(...prices) : null;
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
      compareAt: r.compare_at_price != null ? Number(r.compare_at_price) : COMPARE_AT[r.slug] ?? null,
      image:
        coverImage(r.product_images) ??
        productImages(r.slug, [])[0] ??
        PICK_IMAGE[r.slug] ?? (cat ? CATEGORY_IMAGE[cat] ?? null : null),
      inStock: prices.length > 0,
      isBundle,
      readyToGift: isBundle || cat === "islamic-gifts",
      moments: momentsFor(r.slug, cat),
      createdAt: r.created_at,
    };
  });
}
