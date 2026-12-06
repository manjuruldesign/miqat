import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { DEFAULT_CONTENT, contentWithDefaults, type ContentMap } from "@/lib/content/types";

export const CONTENT_TAG = "content";

/** Published website content, cached until an admin publishes (or 5 minutes, so schedules kick in). */
export const getSiteContentCached = unstable_cache(
  async (): Promise<ContentMap> => {
    try {
      const { data } = await createPublicClient().rpc("get_site_content");
      const by = new Map(((data ?? []) as { key: string; value: unknown }[]).map((r) => [r.key, r.value]));
      return {
        homepage: contentWithDefaults("homepage", by.get("homepage")),
        announcement: contentWithDefaults("announcement", by.get("announcement")),
        banners: contentWithDefaults("banners", by.get("banners")),
        seo: contentWithDefaults("seo", by.get("seo")),
      };
    } catch {
      return DEFAULT_CONTENT;
    }
  },
  ["site-content-v1"],
  { revalidate: 300, tags: [CONTENT_TAG] }
);

/** Merge admin SEO for a path over the page's own title/description. */
export async function seoFor(path: string, fallback: { title?: string; description?: string }) {
  const { seo } = await getSiteContentCached();
  const s = seo[path];
  return {
    title: s?.title?.trim() ? { absolute: s.title.trim() } : fallback.title,
    description: s?.description?.trim() || fallback.description,
  };
}
