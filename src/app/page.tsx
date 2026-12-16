import { Fragment } from "react";
import { getCategoriesCached, getProductsBySlugCached, getShopCatalogCached } from "@/lib/storefront/cached";
import { Navbar } from "@/components/storefront/navbar";
import { Hero } from "@/components/storefront/hero";
import { PromiseMarquee } from "@/components/storefront/promise-marquee";
import { TopCollectionSection } from "@/components/storefront/top-collection-section";
import { StrapExplorer } from "@/components/storefront/strap-explorer";
import { MomentsSection } from "@/components/storefront/moments-section";
import { RamadanBanner } from "@/components/storefront/ramadan-banner";
import { CuratedSection } from "@/components/storefront/curated-section";
import { DeliveryTimeline } from "@/components/storefront/delivery-timeline";
import { BundlesSection } from "@/components/storefront/bundles-section";
import { CustomerExperiences } from "@/components/storefront/customer-experiences";
import { CUSTOMER_STORIES, STORIES_ARE_SAMPLES } from "@/lib/storefront/customer-stories";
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
  const [curated, bundles, categoriesWithCounts] = await Promise.all([
    getProductsBySlugCached(home.curated_slugs),
    getShopCatalogCached(),
    getCategoriesCached(),
  ]);

  const now = requestTime();

  // Order and visibility come from Admin → Content → Homepage; banners also respect their schedule.
  const render: Record<HomeSectionKey, () => React.ReactNode> = {
    hero: () => (
      <div className="flex w-full flex-col">
        <Hero content={home.hero} />
        <PromiseMarquee />
      </div>
    ),
    categories: () => (
      <TopCollectionSection title="Top collections" products={(bundles ?? []).filter((p) => p.categorySlug === "watches" && p.inStock).slice(0, 3)} />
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
    stories: () => <CustomerExperiences stories={CUSTOMER_STORIES} samples={STORIES_ARE_SAMPLES} />,
    giftbox: () => (isLive(content.banners.giftbox, now) ? <GiftBoxBanner banner={content.banners.giftbox} /> : null),
  };

  return (
    <>
      <Navbar categories={categoriesWithCounts} />
      <main className="flex w-full flex-col gap-8 md:gap-12 lg:gap-16">
        {home.sections.filter((s) => s.visible).map((s) => (
          <Fragment key={s.key}>{render[s.key]()}</Fragment>
        ))}
      </main>
      <Footer />
    </>
  );
}
