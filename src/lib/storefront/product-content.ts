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
  /** Note under "7-day easy returns". */
  returnsNote?: string;
};

const CAT = {
  books: "/home/categories/books.png",
  watches: "/home/categories/watches.png",
  foods: "/home/categories/foods.png",
  fashion: "/home/categories/fashion.png",
  fragrance: "/home/categories/fragrance.png",
  gifts: "/home/categories/gifts.png",
};

export const PRODUCT_CONTENT: Record<string, ProductContent> = {
  "oud-al-layl-attar-6ml": {
    subtitle: "Alcohol-free oud attar · 6ml roll-on",
    headline: "A deep, calm oud for the evening",
    paragraphs: [
      "Oud Al Layl opens with warm saffron, moves into smoky agarwood and settles on soft amber and musk. Oil-based and alcohol-free, it stays close to the skin and lasts from Jumu'ah into the night.",
      "Every bottle's seal and fill are checked before it ships, then packed in our signature sleeve, for you or as a gift.",
    ],
    specs: [
      { label: "Top notes", value: "Saffron, bergamot" },
      { label: "Heart notes", value: "Agarwood (oud), rose" },
      { label: "Base notes", value: "Amber, white musk" },
      { label: "Longevity", value: "8–10 hours on skin" },
      { label: "Size", value: "6ml roll-on" },
      { label: "Alcohol", value: "None, pure oil" },
    ],
    images: [CAT.fragrance],
    returnsNote: "Unopened bottles can be returned",
  },
  "fresh-attar-daytime": { images: [CAT.fragrance], returnsNote: "Unopened bottles can be returned" },
  "the-fragrance-duo-bundle": { images: [CAT.fragrance], returnsNote: "Unopened bottles can be returned" },
  "the-seekers-journal": { images: ["/home/picks/the-seekers-journal.png"] },
  "raw-sundarbans-honey-500g": { images: ["/home/picks/raw-sundarbans-honey-500g.png"], returnsNote: "Sealed jars, full refund" },
  "velvet-prayer-mat-maroon": { images: ["/home/picks/velvet-prayer-mat-maroon.png"] },
  "medjool-dates-1kg": { images: [CAT.foods], returnsNote: "Sealed packs, full refund" },
  "the-iftar-table-bundle": { images: [CAT.foods] },
  "charcoal-everyday-panjabi": { images: [CAT.fashion], returnsNote: "Unworn items can be returned" },
  "cream-everyday-panjabi": { images: [CAT.fashion], returnsNote: "Unworn items can be returned" },
  "minimalist-field-watch": { images: [CAT.watches] },
  "miqat-classic-steel": { images: [CAT.watches] },
  "miqat-heritage-leather": { images: [CAT.watches] },
  "classic-reading-set-3-books": { images: [CAT.books] },
  "reflections-on-faith": { images: [CAT.books] },
  "riyad-as-salihin-english": { images: [CAT.books] },
  "the-seerah-companion": { images: [CAT.books] },
  "the-ramadan-reset-bundle": { images: [CAT.books] },
  "signature-gift-box": { images: [CAT.gifts] },
  "the-gifting-edit-bundle": { images: [CAT.gifts] },
};

/** "How to use" guidance by category, used when a product has none of its own. */
export const HOW_TO_USE_BY_CATEGORY: Record<string, string[]> = {
  "attar": [
    "Apply a little to the wrists, behind the ears and at the base of the neck.",
    "Don't rub it in, let it settle. A little goes a long way; reapply after a few hours if you like.",
    "Store upright, away from heat and direct sun.",
  ],
  foods: [
    "Store in a cool, dry place and keep sealed after opening.",
    "Raw honey can crystallise naturally, warm the jar gently in water to loosen it.",
  ],
  "panjabi": [
    "Wash gently in cold water with similar colours.",
    "Dry in the shade and iron inside out on medium heat.",
  ],
  watches: ["Keep away from water beyond light splashes.", "Wipe the case and strap with a soft, dry cloth."],
  "islamic-books": ["Keep away from damp and direct sunlight.", "Store upright on a shelf to protect the spine."],
};
export const DEFAULT_HOW_TO_USE = [
  "Every MIQAT order is checked by hand before it ships.",
  "If something isn't right when it arrives, message us within 7 days and we'll make it right.",
];

/** Extra demo photos so the gallery slider shows while real product photos are not uploaded yet. */
const DEMO_POOL = ["/home/hero-model.png", "/home/gift-box-banner.jpg", "/home/categories/fashion.png", "/home/categories/watches.png", "/home/categories/fragrance.png", "/home/categories/gifts.png"];

/** Uploaded photos win; until then a product shows its demo image plus demo extras (4 in all). */
export function productImages(slug: string, dbImages: string[]): string[] {
  if (dbImages.length) return dbImages;
  const own = PRODUCT_CONTENT[slug]?.images ?? [];
  if (!own.length) return [];
  return [...own, ...DEMO_POOL.filter((src) => !own.includes(src))].slice(0, 4);
}
