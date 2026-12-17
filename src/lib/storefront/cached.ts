import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { getShopCatalog } from "@/lib/storefront/shop-catalog";

/** Tag busted by admin catalog / inventory changes. */
export const CATALOG_TAG = "catalog";
const FIVE_MIN = 300;

/** Public catalog reads, cached for 5 minutes (or until an admin edit). */
export const getCategoriesCached = unstable_cache(() => getCategoriesWithCounts(createPublicClient()), ["categories-v3"], {
  revalidate: FIVE_MIN,
  tags: [CATALOG_TAG],
});

export const getShopCatalogCached = unstable_cache(() => getShopCatalog(createPublicClient()), ["shop-catalog-v9"], {
  revalidate: FIVE_MIN,
  tags: [CATALOG_TAG],
});

export const REVIEWS_TAG = "reviews";

export const getProductCached = unstable_cache(
  async (slug: string) => (await import("@/lib/storefront/listing")).getProductBySlug(createPublicClient(), slug),
  ["product-by-slug-v9"],
  { revalidate: FIVE_MIN, tags: [CATALOG_TAG] }
);

export const getRelatedCached = unstable_cache(
  async (categoryId: string | null, productId: string) =>
    (await import("@/lib/storefront/listing")).getRelatedProducts(createPublicClient(), categoryId, productId),
  ["related-products-v9"],
  { revalidate: FIVE_MIN, tags: [CATALOG_TAG] }
);

export const getProductsBySlugCached = unstable_cache(
  async (slugs: string[]) => (await import("@/lib/storefront/products")).getProductsBySlug(createPublicClient(), slugs),
  ["products-by-slug-v8"],
  { revalidate: FIVE_MIN, tags: [CATALOG_TAG] }
);

/** Approved reviews only — safe to share between visitors. */
export const getReviewsCached = unstable_cache(
  async (productId: string) => (await import("@/lib/storefront/reviews")).getProductReviews(createPublicClient(), productId),
  ["product-reviews-v2"],
  { revalidate: FIVE_MIN, tags: [REVIEWS_TAG] }
);

/** Newest approved reviews for the homepage. The page keeps only reviews of watches. */
export const getHomeReviewsCached = unstable_cache(
  async () => {
    try {
      const { data } = await createPublicClient()
        .from("product_reviews")
        .select("id, product_id, display_name, location, rating, body, created_at")
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(24);
      return (data ?? []) as { id: string; product_id: string; display_name: string; location: string | null; rating: number; body: string; created_at: string }[];
    } catch {
      return [];
    }
  },
  ["home-reviews-v1"],
  { revalidate: FIVE_MIN, tags: [REVIEWS_TAG] }
);
