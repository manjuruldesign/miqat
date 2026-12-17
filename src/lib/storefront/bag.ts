import type { SupabaseClient } from "@supabase/supabase-js";
import { COMPARE_AT } from "@/lib/storefront/compare-at";
import { productImages } from "@/lib/storefront/product-content";
import { withDemoWatches } from "@/lib/storefront/demo-watches";

export type CartLine = {
  slug: string;
  name: string;
  /** e.g. "6ml", "Hardcover · Maroon" — empty when the product has one option. */
  variant: string;
  price: number;
  compareAt?: number | null;
  image: string | null;
  qty: number;
  /** Category slug, e.g. "watches"; used for the 2-watch free-delivery rule. Older bag lines may lack it. */
  category?: string | null;
};

export type WishItem = {
  slug: string;
  name: string;
  price: number | null;
  compareAt: number | null;
  image: string | null;
};

export type BagSeed = { cart: CartLine[]; wishlist: WishItem[] };

/** Free delivery inside Dhaka from this subtotal (Figma 4433:10888). */
/** 0 = no standing free-delivery threshold (free delivery runs as occasional campaigns). */
export const FREE_DELIVERY_MIN = 0;

/** Delivery is free when the order has at least this many watches (same rule as the order function). */
export const FREE_DELIVERY_WATCHES = 2;
/** Watches in the bag, counted by quantity. */
export const watchCount = (lines: { category?: string | null; qty: number }[]) =>
  lines.reduce((n, l) => n + (l.category === "watches" ? l.qty : 0), 0);

/** Demo bag — same three items as the checkout page. */
export const DEMO_CART = [
  { slug: "oud-al-layl-attar-6ml", qty: 1 },
  { slug: "the-seekers-journal", qty: 1 },
  { slug: "medjool-dates-1kg", qty: 2 },
];

/** Demo wishlist (Figma 4433:10635). */
export const DEMO_WISHLIST = ["velvet-prayer-mat-maroon", "poedagar-821-steel-black", "signature-gift-box"];

type Row = {
  name: string;
  slug: string;
  product_variants: { variant_label: string | null; selling_price: number; is_active: boolean }[] | null;
};

export async function getBagSeed(supabase: SupabaseClient): Promise<BagSeed> {
  const slugs = [...DEMO_CART.map((c) => c.slug), ...DEMO_WISHLIST];
  const { data } = await supabase
    .from("products")
    .select("name, slug, product_variants(variant_label, selling_price, is_active)")
    .in("slug", slugs)
    .eq("status", "active");
  const rows = new Map(withDemoWatches((data ?? []) as Row[], (r) => slugs.includes(r.slug)).map((r) => [r.slug, r]));

  const cart: CartLine[] = DEMO_CART.flatMap(({ slug, qty }) => {
    const r = rows.get(slug);
    const v = r?.product_variants?.find((x) => x.is_active);
    if (!r || !v) return [];
    const [base, ...rest] = r.name.split(" · ");
    const variant = (v.variant_label ?? "").trim() || rest.join(" · ");
    return [{ slug, name: base, variant, price: Number(v.selling_price), compareAt: COMPARE_AT[slug] ?? null, image: productImages(slug, [])[0] ?? null, qty }];
  });

  const wishlist: WishItem[] = DEMO_WISHLIST.flatMap((slug) => {
    const r = rows.get(slug);
    if (!r) return [];
    const prices = (r.product_variants ?? []).filter((x) => x.is_active).map((x) => Number(x.selling_price));
    return [
      {
        slug,
        name: r.name,
        price: prices.length ? Math.min(...prices) : null,
        compareAt: COMPARE_AT[slug] ?? null,
        image: productImages(slug, [])[0] ?? null,
      },
    ];
  });

  return { cart, wishlist };
}

export const DELIVERY_ZONES = {
  inside: { label: "All of Bangladesh", eta: "Arrives in 2–4 days", fee: 120 },
  outside: { label: "All of Bangladesh", eta: "Arrives in 2–4 days", fee: 120 },
} as const;
export type DeliveryZone = keyof typeof DELIVERY_ZONES;

/** Same rule the order RPC applies: free inside Dhaka from FREE_DELIVERY_MIN. */
export function deliveryFee(zone: DeliveryZone, subtotal: number) {
  return FREE_DELIVERY_MIN > 0 && subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_ZONES[zone].fee;
}

/** Points earned on an order (1 per ৳100 paid). */
export const pointsEarned = (total: number) => Math.floor(total / 100);
