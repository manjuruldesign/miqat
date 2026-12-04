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
    headline: "A deep, quiet oud for the evening",
    paragraphs: [
      "Oud Al Layl opens with warm saffron, settles into smoky agarwood and dries down to soft amber and musk. It is oil-based and alcohol-free, so it sits close to the skin and lasts through Jumu’ah and well into the night.",
      "Each bottle is checked for seal and fill before it ships, and packed in our signature sleeve — ready to keep or to give.",
    ],
    specs: [
      { label: "Top notes", value: "Saffron, bergamot" },
      { label: "Heart", value: "Agarwood (oud), rose" },
      { label: "Base", value: "Amber, white musk" },
      { label: "Longevity", value: "8–10 hours on skin" },
      { label: "Volume", value: "6ml roll-on" },
      { label: "Alcohol", value: "None — pure oil" },
    ],
    images: [CAT.fragrance],
    returnsNote: "Unopened bottles, full refund",
  },
  "fresh-attar-daytime": { images: [CAT.fragrance], returnsNote: "Unopened bottles, full refund" },
  "the-fragrance-duo-bundle": { images: [CAT.fragrance], returnsNote: "Unopened bottles, full refund" },
  "the-seekers-journal": { images: ["/home/picks/the-seekers-journal.png"] },
  "raw-sundarbans-honey-500g": { images: ["/home/picks/raw-sundarbans-honey-500g.png"], returnsNote: "Sealed jars, full refund" },
  "velvet-prayer-mat-maroon": { images: ["/home/picks/velvet-prayer-mat-maroon.png"] },
  "medjool-dates-1kg": { images: [CAT.foods], returnsNote: "Sealed packs, full refund" },
  "the-iftar-table-bundle": { images: [CAT.foods] },
  "charcoal-everyday-panjabi": { images: [CAT.fashion], returnsNote: "Unworn with tags, full refund" },
  "cream-everyday-panjabi": { images: [CAT.fashion], returnsNote: "Unworn with tags, full refund" },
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
  "attar-fragrances": [
    "Roll a little onto pulse points — wrists, behind the ears and the base of the throat.",
    "Let it settle rather than rubbing it in. A little goes a long way; reapply after a few hours if you like.",
    "Store upright, away from heat and direct sunlight.",
  ],
  foods: [
    "Store in a cool, dry place and keep sealed after opening.",
    "Raw honey can crystallise naturally — warm the jar gently in water to loosen it.",
  ],
  "panjabi-clothing": [
    "Machine wash cold on a gentle cycle with similar colours.",
    "Dry in the shade and iron on medium heat, inside out.",
  ],
  watches: ["Avoid water beyond light splashes.", "Wipe the case and strap with a soft, dry cloth."],
  "islamic-books": ["Keep away from damp and direct sunlight.", "Store upright on a shelf to protect the spine."],
};
export const DEFAULT_HOW_TO_USE = [
  "Every MIQAT order is checked by hand before it ships.",
  "If anything isn’t right when it arrives, message us within 7 days and we’ll make it right.",
];

export function productImages(slug: string, dbImages: string[]): string[] {
  return dbImages.length ? dbImages : PRODUCT_CONTENT[slug]?.images ?? [];
}
