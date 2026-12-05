import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { getShopCatalog } from "@/lib/storefront/shop-catalog";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { GiftBoxBanner } from "@/components/storefront/gift-box-banner";
import { ShopPromoBanner } from "@/components/storefront/shop/shop-promo-banner";
import { ShopExplorer } from "@/components/storefront/shop/shop-explorer";
import { SearchNoResults } from "@/components/storefront/shop/search-no-results";

type Params = { q?: string; category?: string; moment?: string; sort?: string; page?: string; offer?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `“${q}” — MIQAT` : "Shop the collection — MIQAT" };
}

/** Figma "Search & Filter / Hi-Fi" (4370:12598). */
export default async function SearchPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const query = (sp.q ?? "").trim().slice(0, 80);
  const supabase = await createClient();
  const [categories, catalog] = await Promise.all([getCategoriesWithCounts(supabase), getShopCatalog(supabase)]);

  const q = query.toLowerCase();
  const matches = q
    ? catalog.filter((p) => [p.name, p.description, p.categoryLabel ?? ""].some((s) => s.toLowerCase().includes(q))).length
    : catalog.length;

  if (query && matches === 0) {
    return (
      <>
        <Navbar categories={categories} />
        <main className="flex w-full flex-col">
          <SearchNoResults key={query} query={query} />
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <div className="flex w-full flex-col gap-10 px-5 pb-20 pt-6 md:px-10 md:pt-10 lg:px-20">
          <ShopPromoBanner />
          <ShopExplorer
            key={query}
            catalog={catalog}
            title={query ? `Results for “${query}”` : "Shop the collection"}
            initial={{ q: query, category: sp.category, moment: sp.moment, sort: sp.sort, offer: sp.offer, page: Number(sp.page) || 1 }}
          />
        </div>
        <GiftBoxBanner />
      </main>
      <Footer />
    </>
  );
}
