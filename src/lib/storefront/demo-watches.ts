/**
 * DEMO: the four watch models Miqat ordered on MoveOn (Dec 2026), shown on the demo storefront
 * in place of the three placeholder watches. They are not in the database yet, so every
 * storefront read merges these rows in. Prices are proposals, not final.
 *
 * Photos are the sellers' own listing photos, cropped to remove sales text, price tags and
 * logo badges. They are fetched and cropped at build time by scripts/fetch-moveon-images.mjs
 * into /public/demo/moveon/.
 */

/** The live "watches" category (Bangla name in the database; shown in English). */
export const WATCHES_CATEGORY = { id: "98cb36a4-58b5-4eb4-ae63-3030c5dee5d8", name: "ঘড়ি", slug: "watches" };

/**
 * The demo watches show everywhere, the live site included (Manjurul, Dec 17). They are not in the
 * database, so checkout cannot take them until the real watches are published in Admin.
 */
export const SHOW_DEMO_WATCHES = true;

/** The design's sample review cards: previews and local dev only, never on the live site. */
export const SHOW_SAMPLE_REVIEWS = process.env.VERCEL_ENV !== "production";

/** Placeholder watches these replace. Their rows stay in the database untouched. */
export const PLACEHOLDER_WATCH_SLUGS = ["miqat-classic-steel", "miqat-heritage-leather", "minimalist-field-watch"];

type Spec = { label: string; value: string };
type DemoWatch = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  headline: string;
  details: string;
  description: string;
  specs: Spec[];
  /** image: which photo (0-based) shows this variant, so picking it switches the gallery. */
  variants: { id: string; label: string; price: number; image?: number }[];
  images: { file: string; alt: string }[];
  createdAt: string;
};

const BATTERY = "Quartz, runs on a battery";
const CHECKED = "We start and check every watch by hand before it's packed.";

const WATCHES: DemoWatch[] = [
  {
    id: "d0d0d0d0-0000-4000-8000-000000000930",
    slug: "poedagar-p930-steel",
    name: "Poedagar P930",
    subtitle: "A flat steel case that flows into its bracelet.",
    headline: "Clean lines, all steel.",
    description: "Poedagar P930 quartz watch with a steel bracelet, day and date, and a black or white dial.",
    details: [
      "The Poedagar P930 has a flat, wide case that runs straight into its steel bracelet. Day and date sit at three o'clock, and the hands glow in the dark.",
      "Choose a black dial or a white dial.",
      CHECKED,
    ].join("\n\n"),
    specs: [
      { label: "Brand", value: "Poedagar" },
      { label: "Model", value: "P930" },
      { label: "Movement", value: BATTERY },
      { label: "Dial", value: "Black or white" },
      { label: "Bracelet", value: "Steel, silver tone" },
      { label: "Glass", value: "Mineral" },
      { label: "Water resistance", value: "30 m: fine for rain and hand washing, not for swimming" },
      { label: "Features", value: "Day and date, glowing hands" },
    ],
    variants: [
      { id: "d0d0d0d0-0000-4000-8000-000000093001", label: "Black dial", price: 1890, image: 0 },
      { id: "d0d0d0d0-0000-4000-8000-000000093002", label: "White dial", price: 1890, image: 1 },
    ],
    images: [
      { file: "poedagar-p930-steel-1-v4.jpg", alt: "Poedagar P930 with a black dial on a steel bracelet" },
      { file: "poedagar-p930-steel-2-v4.jpg", alt: "Poedagar P930 with a white dial on a steel bracelet" },
      { file: "poedagar-p930-steel-3-v4.jpg", alt: "Poedagar P930 hands glowing in the dark" },
      { file: "poedagar-p930-steel-4-v4.jpg", alt: "The mineral glass of the Poedagar P930" },
    ],
    createdAt: "2026-12-16T00:00:01Z",
  },
  {
    id: "d0d0d0d0-0000-4000-8000-000000000821",
    slug: "poedagar-821-steel-black",
    name: "Poedagar 821",
    subtitle: "A textured black dial on a steel bracelet.",
    headline: "Black dial, bright hands.",
    description: "Poedagar 821 quartz watch with a textured black dial, day and date, on a steel bracelet.",
    details: [
      "The Poedagar 821 sets a textured black dial in a steel case with a brushed and polished bracelet. Day and date sit at three o'clock, and the hands glow in the dark.",
      CHECKED,
    ].join("\n\n"),
    specs: [
      { label: "Brand", value: "Poedagar" },
      { label: "Model", value: "821" },
      { label: "Movement", value: BATTERY },
      { label: "Dial", value: "Black, textured" },
      { label: "Bracelet", value: "Steel, silver tone" },
      { label: "Glass", value: "Mineral" },
      { label: "Water resistance", value: "30 m: fine for rain and hand washing, not for swimming" },
      { label: "Features", value: "Day and date, glowing hands" },
    ],
    variants: [{ id: "d0d0d0d0-0000-4000-8000-000000082101", label: "Silver case, black dial", price: 1890 }],
    images: [
      { file: "poedagar-821-steel-black-1-v4.jpg", alt: "Poedagar 821 with a black dial on a steel bracelet" },
      { file: "poedagar-821-steel-black-2-v4.jpg", alt: "Close look at the Poedagar 821 steel bracelet" },
      { file: "poedagar-821-steel-black-3-v4.jpg", alt: "Poedagar 821 hands glowing in the dark" },
      { file: "poedagar-821-steel-black-4-v4.jpg", alt: "The mineral glass of the Poedagar 821" },
    ],
    createdAt: "2026-12-16T00:00:02Z",
  },
  {
    id: "d0d0d0d0-0000-4000-8000-000000000908",
    slug: "poedagar-908-leather-white",
    name: "Poedagar 908",
    subtitle: "A layered white dial on a leather strap.",
    headline: "A dressed-up dial.",
    description: "Poedagar 908 quartz watch with a layered white dial on a leather strap, in rose gold or silver.",
    details: [
      "The Poedagar 908 has a white dial with three small sub-dials, a sun and moon window and a date window, in a polished case on a leather strap.",
      "Choose a rose gold case on brown leather or a silver case on black leather.",
      CHECKED,
    ].join("\n\n"),
    specs: [
      { label: "Brand", value: "Poedagar" },
      { label: "Model", value: "908" },
      { label: "Movement", value: BATTERY },
      { label: "Dial", value: "White, with sub-dials and a sun and moon window" },
      { label: "Case and strap", value: "Rose gold on brown leather, or silver on black leather" },
      { label: "Glass", value: "Mineral" },
      { label: "Water resistance", value: "Rated 50 m by the maker. Keep the leather strap dry." },
      { label: "Features", value: "Date, glowing hands" },
    ],
    variants: [
      { id: "d0d0d0d0-0000-4000-8000-000000090801", label: "Rose gold, brown leather", price: 1590, image: 0 },
      { id: "d0d0d0d0-0000-4000-8000-000000090802", label: "Silver, black leather", price: 1590, image: 2 },
    ],
    images: [
      { file: "poedagar-908-leather-white-3-v4.jpg", alt: "Side view of the rose gold Poedagar 908" },
      { file: "poedagar-908-leather-white-1-v4.jpg", alt: "Poedagar 908 in rose gold with a white dial on brown leather" },
      { file: "poedagar-908-leather-white-2-v4.jpg", alt: "Poedagar 908 in silver with a white dial on black leather" },
      { file: "poedagar-908-leather-white-4-v4.jpg", alt: "The rose gold Poedagar 908 dial up close" },
    ],
    createdAt: "2026-12-16T00:00:03Z",
  },
  {
    id: "d0d0d0d0-0000-4000-8000-000000009111",
    slug: "laurette-9111-steel-grey",
    name: "Laurette 9111",
    subtitle: "A faceted case with a soft grey dial.",
    headline: "Sharp lines, quiet grey.",
    description: "Laurette 9111 quartz watch with a faceted case, grey dial, day and date, on a silver-tone bracelet.",
    details: [
      "The Laurette 9111 has a faceted case and a patterned grey dial with day and date windows. The hands glow in the dark.",
      "This is a quartz watch that runs on a battery. The dial is printed with the word Automatic, but the movement inside is quartz.",
      CHECKED,
    ].join("\n\n"),
    specs: [
      { label: "Brand", value: "Laurette" },
      { label: "Model", value: "9111" },
      { label: "Movement", value: `${BATTERY} (the dial says Automatic, but it is quartz)` },
      { label: "Case", value: "41 mm wide, 14 mm thick, alloy" },
      { label: "Bracelet", value: "Alloy, silver tone, steel butterfly clasp" },
      { label: "Glass", value: "Mineral" },
      { label: "Water resistance", value: "30 m: fine for rain and hand washing, not for swimming" },
      { label: "Features", value: "Day and date, glowing hands, see-through case back" },
    ],
    variants: [{ id: "d0d0d0d0-0000-4000-8000-000000911101", label: "Silver case, grey dial", price: 1490 }],
    images: [
      { file: "laurette-9111-steel-grey-2-v4.jpg", alt: "The Laurette 9111 dial up close" },
      { file: "laurette-9111-steel-grey-1-v4.jpg", alt: "Laurette 9111 with a grey dial on a silver-tone bracelet" },
      { file: "laurette-9111-steel-grey-3-v4.jpg", alt: "Laurette 9111 on the wrist" },
      { file: "laurette-9111-steel-grey-4-v4.jpg", alt: "Laurette 9111 hands glowing in the dark" },
    ],
    createdAt: "2026-12-16T00:00:04Z",
  },
];

/** The demo watches as database-shaped rows (a superset of every storefront select). */
export const DEMO_WATCH_ROWS = WATCHES.map((w) => ({
  id: w.id,
  name: w.name,
  slug: w.slug,
  description: w.description,
  created_at: w.createdAt,
  category_id: WATCHES_CATEGORY.id,
  compare_at_price: null as number | null,
  status: "active",
  categories: { name: WATCHES_CATEGORY.name, slug: WATCHES_CATEGORY.slug },
  product_variants: w.variants.map((v) => ({ id: v.id, variant_label: v.label, selling_price: v.price, is_active: true })),
  product_images: w.images.map((img, i) => ({ url: `/demo/moveon/${img.file}`, alt_text: img.alt, sort_order: i })),
  subtitle: w.subtitle,
  headline: w.headline,
  details: w.details,
  specs: w.specs,
  how_to_use: null as string[] | null,
  returns_note: null as string | null,
  seo_title: null as string | null,
  seo_description: w.description,
  seo_keywords: [] as string[],
  og_image_url: null as string | null,
}));

export type DemoWatchRow = (typeof DEMO_WATCH_ROWS)[number];

/** Variant id to the index of the photo that shows it, for the demo watches with colour options. */
export const DEMO_VARIANT_IMAGE: Record<string, number> = Object.fromEntries(
  WATCHES.flatMap((w) => w.variants.filter((v) => v.image !== undefined).map((v) => [v.id, v.image as number])),
);

export const isPlaceholderWatch = (slug: string) => PLACEHOLDER_WATCH_SLUGS.includes(slug);
export const demoWatchBySlug = (slug: string) => (SHOW_DEMO_WATCHES ? DEMO_WATCH_ROWS.find((r) => r.slug === slug) ?? null : null);

/**
 * Drops the placeholder watches from database rows and adds the demo watches that pass `keep`.
 * The demo rows carry every field the storefront selects, so they fit any row type.
 */
export function withDemoWatches<T extends { slug: string }>(rows: T[], keep: (r: DemoWatchRow) => boolean = () => true): T[] {
  const real = rows.filter((r) => !isPlaceholderWatch(r.slug));
  if (!SHOW_DEMO_WATCHES) return real;
  const seen = new Set(real.map((r) => r.slug));
  const extra = DEMO_WATCH_ROWS.filter((r) => !seen.has(r.slug) && keep(r)) as unknown as T[];
  return [...real, ...extra];
}

/** Text match used by the search box, same fields as the database query (name, description). */
export const demoMatches = (q: string) => (r: DemoWatchRow) => {
  const s = q.trim().toLowerCase();
  return Boolean(s) && (r.name.toLowerCase().includes(s) || r.description.toLowerCase().includes(s));
};
