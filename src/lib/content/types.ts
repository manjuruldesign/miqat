/** Website content shapes + defaults (identical to the hand-built site, so nothing changes until edited). Client-safe. */

export type HomeSectionKey =
  | "hero"
  | "categories"
  | "picks"
  | "moments"
  | "seasonal"
  | "curated"
  | "membership"
  | "bundles"
  | "stories"
  | "giftbox";

export const HOME_SECTION_INFO: Record<HomeSectionKey, { label: string; source: string; detail: string }> = {
  hero: { label: "Hero", source: "Homepage", detail: "Heading, intro, button and photo" },
  categories: { label: "Featured categories", source: "Catalog", detail: "Category tiles" },
  picks: { label: "This week's picks", source: "Catalog", detail: "Products picked by hand" },
  moments: { label: "Shop by moment", source: "Built-in", detail: "Jumu'ah, Ramadan, gifting…" },
  seasonal: { label: "Seasonal banner", source: "Banners", detail: "Countdown campaign (Ramadan)" },
  curated: { label: "Curated for you", source: "Catalog", detail: "Products picked by hand" },
  membership: { label: "Membership", source: "Built-in", detail: "MIQAT points explainer" },
  bundles: { label: "Bundles", source: "Catalog", detail: "Bundle products" },
  stories: { label: "Customer experiences", source: "Built-in", detail: "Customer stories" },
  giftbox: { label: "Gift box banner", source: "Banners", detail: "Full-width photo banner" },
};

export interface HomepageContent {
  sections: { key: HomeSectionKey; visible: boolean }[];
  hero: { heading: string; subheading: string; cta_label: string; cta_href: string; image_url: string; image_alt: string };
  category_slugs: string[];
  picks_slugs: string[];
  curated_slugs: string[];
}

export interface AnnouncementContent {
  enabled: boolean;
  badge: string;
  text: string;
  link: string;
  starts_at: string | null;
  ends_at: string | null;
}

export interface BannerContent {
  enabled: boolean;
  eyebrow: string;
  heading: string;
  body: string;
  cta_label: string;
  cta_href: string;
  image_url: string;
  image_alt: string;
  starts_at: string | null;
  ends_at: string | null;
  /** Seasonal banner only: the countdown counts down to this moment. */
  countdown_to?: string | null;
}

export interface BannersContent {
  seasonal: BannerContent;
  giftbox: BannerContent;
}

export interface PageSeo {
  title: string;
  description: string;
}
export type SeoContent = Record<string, PageSeo>;

/** Link-preview image (Open Graph) used when a page is shared on Facebook, WhatsApp, Messenger, X, LinkedIn… */
export interface SharingImage {
  image_url: string;
  image_alt: string;
}
export interface SharingContent extends SharingImage {
  /** Optional per-page overrides, keyed by SITE_PAGES path. */
  pages: Record<string, SharingImage>;
}
/** Recommended by Facebook/LinkedIn; WhatsApp and X crop to the same 1.91:1 shape. */
export const OG_IMAGE = { width: 1200, height: 630, minWidth: 600, minHeight: 315 } as const;
/** JPG and PNG are the only formats every major app previews reliably. */
export const isOgFormat = (url: string) => /\.(jpe?g|png)$/i.test(url.split(/[?#]/)[0]);

export interface ContentMap {
  homepage: HomepageContent;
  announcement: AnnouncementContent;
  banners: BannersContent;
  seo: SeoContent;
  sharing: SharingContent;
}
export type ContentKey = keyof ContentMap;

export const DEFAULT_CONTENT: ContentMap = {
  homepage: {
    sections: (Object.keys(HOME_SECTION_INFO) as HomeSectionKey[]).map((key) => ({ key, visible: true })),
    hero: {
      heading: "Islamic lifestyle,\nthoughtfully curated.",
      subheading: "Books, attar, panjabi, watches and gifts — chosen for everyday Muslim life and checked by hand.",
      cta_label: "Explore the collection",
      cta_href: "/search",
      image_url: "/home/hero-model.png",
      image_alt: "A man in a maroon MIQAT panjabi sitting on a leather chair",
    },
    category_slugs: ["islamic-books", "watches", "foods", "panjabi-clothing", "attar-fragrances", "islamic-gifts"],
    picks_slugs: ["the-seekers-journal", "raw-sundarbans-honey-500g", "velvet-prayer-mat-maroon", "wooden-tasbih-33-beads", "medjool-dates-1kg"],
    curated_slugs: [
      "the-seekers-journal",
      "charcoal-everyday-panjabi",
      "minimalist-field-watch",
      "oud-al-layl-attar-6ml",
      "cream-everyday-panjabi",
      "classic-reading-set-3-books",
      "signature-gift-box",
      "medjool-dates-1kg",
    ],
  },
  announcement: {
    enabled: true,
    badge: "NEW",
    text: "The Ramadan edit is here · Cash on delivery across Bangladesh",
    link: "",
    starts_at: null,
    ends_at: null,
  },
  banners: {
    seasonal: {
      enabled: true,
      eyebrow: "Ramadan early access · 1448 AH",
      heading: "Prepare your heart before the month arrives.",
      body: "Reflection reads, journals, attars and dates — gathered early. MIQAT members shop the edit first.",
      cta_label: "Explore the edit",
      cta_href: "/search",
      image_url: "",
      image_alt: "",
      starts_at: null,
      ends_at: null,
      countdown_to: null,
    },
    giftbox: {
      enabled: true,
      eyebrow: "The MIQAT gift box",
      heading: "Give something that means something.",
      body: "Curated sets of books, attar, honey and prayer essentials — packed by hand in our signature box, ready to give.",
      cta_label: "Shop gift boxes",
      cta_href: "/category/islamic-gifts",
      image_url: "/home/gift-box-banner.jpg",
      image_alt: "A maroon MIQAT gift box tied with a cream ribbon, resting on a rock",
      starts_at: null,
      ends_at: null,
    },
  },
  seo: {},
  sharing: { image_url: "", image_alt: "", pages: {} },
};

/** Storefront pages whose search title/description can be set from Content → Pages & SEO. */
export const SITE_PAGES: { path: string; name: string; type: string; defaultTitle: string; defaultDescription: string }[] = [
  { path: "/", name: "Homepage", type: "Home", defaultTitle: "MIQAT — Islamic Lifestyle, Thoughtfully Curated.", defaultDescription: "MIQAT is a Bangladesh-based Islamic lifestyle brand." },
  { path: "/search", name: "Shop all", type: "Catalog", defaultTitle: "Shop the collection — MIQAT", defaultDescription: "" },
  { path: "/our-story", name: "Our story", type: "Brand page", defaultTitle: "Our story — MIQAT", defaultDescription: "MIQAT brings together Islamic books, modest wear, attar, honey and meaningful gifts, chosen with care and delivered across Bangladesh." },
  { path: "/journal", name: "Journal", type: "Brand page", defaultTitle: "Journal — MIQAT", defaultDescription: "Reading lists, guides and gentle reminders for living your faith a little more fully, every day." },
  { path: "/faqs", name: "FAQs", type: "Help", defaultTitle: "FAQs — MIQAT", defaultDescription: "Quick answers about orders, delivery, payment, returns and MIQAT points." },
  { path: "/contact", name: "Contact", type: "Help", defaultTitle: "Contact us — MIQAT", defaultDescription: "Questions about an order, a product or a gift? Call, WhatsApp, email or message the MIQAT team." },
  { path: "/returns-exchanges", name: "Returns & exchanges", type: "Policy", defaultTitle: "Returns & exchanges — MIQAT", defaultDescription: "" },
  { path: "/privacy-policy", name: "Privacy policy", type: "Policy", defaultTitle: "Privacy policy — MIQAT", defaultDescription: "" },
  { path: "/terms", name: "Terms & conditions", type: "Policy", defaultTitle: "Terms & conditions — MIQAT", defaultDescription: "" },
];

export function contentWithDefaults<K extends ContentKey>(key: K, stored: unknown): ContentMap[K] {
  const base = DEFAULT_CONTENT[key];
  if (!stored || typeof stored !== "object") return base;
  if (key === "homepage") {
    const s = stored as Partial<HomepageContent>;
    const known = new Set(Object.keys(HOME_SECTION_INFO));
    const sections = (s.sections ?? []).filter((x) => known.has(x.key));
    // Any section added to the site later is appended so it never silently disappears.
    for (const k of Object.keys(HOME_SECTION_INFO) as HomeSectionKey[]) if (!sections.some((x) => x.key === k)) sections.push({ key: k, visible: true });
    const b = base as HomepageContent;
    return { ...b, ...s, sections, hero: { ...b.hero, ...(s.hero ?? {}) } } as ContentMap[K];
  }
  if (key === "banners") {
    const s = stored as Partial<BannersContent>;
    const b = base as BannersContent;
    return { seasonal: { ...b.seasonal, ...(s.seasonal ?? {}) }, giftbox: { ...b.giftbox, ...(s.giftbox ?? {}) } } as ContentMap[K];
  }
  return { ...base, ...(stored as object) } as ContentMap[K];
}

/** Within its schedule (and switched on)? Dates are ISO strings; null = open-ended. */
export function isLive(item: { enabled: boolean; starts_at: string | null; ends_at: string | null }, now: number) {
  if (!item.enabled) return false;
  if (item.starts_at && Date.parse(item.starts_at) > now) return false;
  if (item.ends_at && Date.parse(item.ends_at) <= now) return false;
  return true;
}

export function scheduleState(item: { enabled: boolean; starts_at: string | null; ends_at: string | null }, now: number) {
  if (!item.enabled) return "Off" as const;
  if (item.starts_at && Date.parse(item.starts_at) > now) return "Scheduled" as const;
  if (item.ends_at && Date.parse(item.ends_at) <= now) return "Ended" as const;
  return "Live" as const;
}
