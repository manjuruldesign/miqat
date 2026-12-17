import { Fragment } from "react";
import { getCategoriesCached, getHomeReviewsCached, getProductsBySlugCached, getShopCatalogCached } from "@/lib/storefront/cached";
import { Navbar } from "@/components/storefront/navbar";
import { HeroSlider } from "@/components/storefront/home/hero-slider";
import { OccasionSlider } from "@/components/storefront/home/occasion-slider";
import { CorporateBanner } from "@/components/storefront/home/corporate-banner";
import { ReviewsSection } from "@/components/storefront/home/reviews-section";
import { PromiseMarquee } from "@/components/storefront/promise-marquee";
import { TopCollectionSection } from "@/components/storefront/top-collection-section";
import { StrapExplorer } from "@/components/storefront/strap-explorer";
import { MomentsSection } from "@/components/storefront/moments-section";
import { RamadanBanner } from "@/components/storefront/ramadan-banner";
import { CuratedSection } from "@/components/storefront/curated-section";
import { DeliveryTimeline } from "@/components/storefront/delivery-timeline";
import { BundlesSection } from "@/components/storefront/bundles-section";
import { MembershipSection } from "@/components/storefront/membership-section";
import { HomeFaq } from "@/components/storefront/home-faq";
import { GiftBoxBanner } from "@/components/storefront/gift-box-banner";
import { Footer } from "@/components/storefront/footer";
import type { Metadata } from "next";
import { getSiteContentCached, seoFor } from "@/lib/content/store";
import { isLive, type HomeSectionKey } from "@/lib/content/types";
import { requestTime } from "@/lib/content/time";

/** "গিফট বক্স ও কম্বো" section is hidden (Manjurul, Dec 2026). Set true to bring it back. */
const SHOW_BUNDLES = false as boolean;

export async function generateMetadata(): Promise<Metadata> {
  return seoFor("/", {});
}

export default async function Home() {
  const content = await getSiteContentCached();
  const home = content.homepage;
  const [curated, bundles, categoriesWithCounts, reviewRows] = await Promise.all([
    getProductsBySlugCached(home.curated_slugs),
    getShopCatalogCached(),
    getCategoriesCached(),
    getHomeReviewsCached(),
  ]);
  const watches = (bundles ?? []).filter((p) => p.categorySlug === "watches" && p.inStock);
  // Only real, approved reviews of watches on sale; the section stays hidden until there is one.
  const watchIds = new Set((bundles ?? []).filter((p) => p.categorySlug === "watches").map((p) => p.id));
  const reviews = reviewRows
    .filter((r) => watchIds.has(r.product_id))
    .map((r) => ({ id: r.id, name: r.display_name, location: r.location, rating: r.rating, body: r.body }));

  const now = requestTime();

  // Order and visibility come from Admin → Content → Homepage; banners also respect their schedule.
  const render: Record<HomeSectionKey, () => React.ReactNode> = {
    hero: () => (
      <div className="flex w-full flex-col">
        <HeroSlider />
        <PromiseMarquee />
      </div>
    ),
    categories: () => (
      <TopCollectionSection title="Top collections" products={watches.slice(0, 3)} />
    ),
    // Removed from the homepage (Manjurul, Dec 16). The component stays in why-miqat.tsx.
    why: () => null,
    faq: () => <HomeFaq />,
    picks: () => <StrapExplorer products={(bundles ?? []).filter((p) => p.categorySlug === "watches")} />,
    moments: () => <MomentsSection products={(bundles ?? []).filter((p) => p.categorySlug === "watches" && p.inStock)} />,
    seasonal: () => (isLive(content.banners.seasonal, now) ? <RamadanBanner banner={content.banners.seasonal} /> : null),
    curated: () => (curated.length ? <CuratedSection products={curated} /> : null),
    delivery: () => <DeliveryTimeline />,
    membership: () => <MembershipSection />,
    bundles: () => (SHOW_BUNDLES ? <BundlesSection products={bundles} /> : null),
    stories: () => <ReviewsSection reviews={reviews} />,
    more: () => <TopCollectionSection title="See more watches" products={watches.slice(3, 9)} />,
    occasions: () => <OccasionSlider />,
    corporate: () => <CorporateBanner />,
    giftbox: () => (isLive(content.banners.giftbox, now) ? <GiftBoxBanner banner={content.banners.giftbox} /> : null),
  };

  return (
    <>
      <Navbar categories={categoriesWithCounts} />
      <main className="flex w-full flex-col">
        {home.sections.filter((s) => s.visible).map((s) => (
          <Fragment key={s.key}>{render[s.key]()}</Fragment>
        ))}
      </main>
      <Footer />
    </>
  );
}
