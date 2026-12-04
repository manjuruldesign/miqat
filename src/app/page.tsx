import { createClient } from "@/lib/supabase/server";
import { getProductsBySlug } from "@/lib/storefront/products";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { Navbar } from "@/components/storefront/navbar";
import { Hero } from "@/components/storefront/hero";
import { CategoriesSection } from "@/components/storefront/categories-section";
import { FlashDealsSection } from "@/components/storefront/flash-deals-section";
import { FLASH_DEALS_SLUGS } from "@/lib/storefront/home-picks";
import { MomentsSection } from "@/components/storefront/moments-section";
import { RamadanBanner } from "@/components/storefront/ramadan-banner";
import { CuratedSection, CURATED_SLUGS } from "@/components/storefront/curated-section";
import { BundlesSection, BUNDLE_SLUGS } from "@/components/storefront/bundles-section";
import { CustomerExperiences } from "@/components/storefront/customer-experiences";
import { CUSTOMER_STORIES, STORIES_ARE_SAMPLES } from "@/lib/storefront/customer-stories";
import { MembershipSection } from "@/components/storefront/membership-section";
import { GiftBoxBanner } from "@/components/storefront/gift-box-banner";
import { Footer } from "@/components/storefront/footer";

// Homepage category tiles, in the order shown in the Figma design
// (node 4333:14008). Real DB categories are used in place of the design's
// placeholder labels ("Books" -> Islamic Books, "Fashion" -> Panjabi &
// Clothing, etc.) per the founder's "it's front end, connect real data"
// direction.
const HOMEPAGE_CATEGORY_SLUGS = [
  "islamic-books",
  "watches",
  "foods",
  "panjabi-clothing",
  "attar-fragrances",
  "islamic-gifts",
];

export default async function Home() {
  const supabase = await createClient();

  const [{ data: allCategories }, flashDeals, curated, bundles, categoriesWithCounts] = await Promise.all([
    supabase.from("categories").select("id, name, slug"),
    getProductsBySlug(supabase, [...FLASH_DEALS_SLUGS]),
    getProductsBySlug(supabase, [...CURATED_SLUGS]),
    getProductsBySlug(supabase, [...BUNDLE_SLUGS]),
    getCategoriesWithCounts(supabase),
  ]);

  const categoriesBySlug = new Map((allCategories ?? []).map((c) => [c.slug, c]));
  const homepageCategories = HOMEPAGE_CATEGORY_SLUGS.map((slug) => categoriesBySlug.get(slug)).filter(
    (c): c is { id: string; name: string; slug: string } => Boolean(c)
  );

  return (
    <>
      <Navbar categories={categoriesWithCounts} />
      <main className="flex w-full flex-col">
        <Hero />
        <CategoriesSection categories={homepageCategories} />
        <FlashDealsSection products={flashDeals} />
        <MomentsSection />
        <RamadanBanner />
        <CuratedSection products={curated} />
        <MembershipSection />
        <BundlesSection products={bundles} />
        <CustomerExperiences stories={CUSTOMER_STORIES} samples={STORIES_ARE_SAMPLES} />
        <GiftBoxBanner />
      </main>
      <Footer />
    </>
  );
}
