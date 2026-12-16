import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/json-ld";
import { createPublicClient } from "@/lib/supabase/public";
import { getActiveProducts } from "@/lib/storefront/listing";
import { getCategoriesCached } from "@/lib/storefront/cached";
import { isHiddenCategory } from "@/lib/storefront/hidden-categories";

/** Rebuilt at most once an hour, so new products show up without a deploy. */
export const revalidate = 3600;

/** Shop pages that stay the same; journal and partner pages are left out until they go live. */
const PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/search", priority: 0.8, changeFrequency: "daily" },
  { path: "/corporate-gifts", priority: 0.5, changeFrequency: "monthly" },
  { path: "/our-story", priority: 0.4, changeFrequency: "monthly" },
  { path: "/faqs", priority: 0.4, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.4, changeFrequency: "monthly" },
  { path: "/returns-exchanges", priority: 0.3, changeFrequency: "monthly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.2, changeFrequency: "monthly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [products, categories] = await Promise.all([
    getActiveProducts(createPublicClient(), 500).catch(() => []),
    getCategoriesCached().catch(() => []),
  ]);
  return [
    ...PAGES.map((p) => ({ url: `${SITE_URL}${p.path === "/" ? "" : p.path}`, lastModified: now, changeFrequency: p.changeFrequency, priority: p.priority })),
    ...categories
      .filter((c) => c.count > 0 && !isHiddenCategory(c.slug))
      .map((c) => ({ url: `${SITE_URL}/category/${c.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((p) => ({ url: `${SITE_URL}/product/${p.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.9 })),
  ];
}
