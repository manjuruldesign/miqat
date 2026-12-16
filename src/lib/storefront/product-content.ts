/**
 * Product page copy and imagery that the database doesn't hold yet
 * (Figma 4379:11325). Images from the product_images table win when present.
 */
export type ProductSpec = { label: string; value: string };
export type ProductContent = {
  subtitle?: string;
  headline?: string;
  paragraphs?: string[];
  specs?: ProductSpec[];
  howToUse?: string[];
  images?: string[];
  /** Note under the returns row (not shown on the watch-only demo). */
  returnsNote?: string;
};

import { DEMO_WATCH_ROWS } from "./demo-watches";

const CAT = {
  watches: "/home/categories/watches.png",
  gifts: "/home/categories/gifts.png",
};

/** DEMO (watch-only store): only watches and the gift box are on sale; the rest are hidden in code. */
export const PRODUCT_CONTENT: Record<string, ProductContent> = {
  "minimalist-field-watch": {
    subtitle: "An easy-read field dial on leather.",
    images: ["/demo/watches/minimalist-field-watch-1.jpg", "/demo/watches/minimalist-field-watch-2.jpg", "/demo/watches/minimalist-field-watch-3.jpg", "/demo/watches/minimalist-field-watch-4.jpg"],
  },
  "miqat-classic-steel": {
    subtitle: "A clean steel case for every day.",
    images: ["/demo/watches/miqat-classic-steel-1.jpg", "/demo/watches/miqat-classic-steel-2.jpg", "/demo/watches/miqat-classic-steel-3.jpg", "/demo/watches/miqat-classic-steel-4.jpg"],
  },
  "miqat-heritage-leather": {
    subtitle: "A classic dial for dressed-up days.",
    images: ["/demo/watches/miqat-heritage-leather-1.jpg", "/demo/watches/miqat-heritage-leather-2.jpg", "/demo/watches/miqat-heritage-leather-3.jpg", "/demo/watches/miqat-heritage-leather-4.jpg"],
  },
  // The four ordered watches: their listing photos, so cart and wishlist lines show them too.
  ...Object.fromEntries(DEMO_WATCH_ROWS.map((r) => [r.slug, { subtitle: r.subtitle, images: r.product_images.map((i) => i.url) }])),
  "signature-gift-box": {
    subtitle: "Our hand-packed box for any watch.",
    images: [CAT.gifts],
  },
};

/** "How to use" guidance by category, used when a product has none of its own. */
export const HOW_TO_USE_BY_CATEGORY: Record<string, string[]> = {
  watches: [
    "Keep it away from water beyond light splashes, unless the watch says it is water resistant.",
    "Wipe the case and strap with a soft, dry cloth.",
    "Keep it away from strong magnets and hard knocks.",
  ],
  "gift-box": ["Keep the box dry and flat until you give it."],
};
export const DEFAULT_HOW_TO_USE = [
  "Every MIQAT order is checked by hand before it ships.",
  "If something isn't right when it arrives, message us on WhatsApp and we'll sort it out.",
];

/** Extra demo photos so the gallery slider shows while real product photos are not uploaded yet. */
const DEMO_POOL = ["/home/categories/watches.png", "/home/gift-box-banner.jpg", "/home/categories/gifts.png", "/home/gift-box-detail.jpg"];

/** Uploaded photos win; until then a product shows its demo image plus demo extras (4 in all). */
export function productImages(slug: string, dbImages: string[]): string[] {
  if (dbImages.length) return dbImages;
  const own = PRODUCT_CONTENT[slug]?.images ?? [];
  if (!own.length) return [];
  return [...own, ...DEMO_POOL.filter((src) => !own.includes(src))].slice(0, 4);
}
