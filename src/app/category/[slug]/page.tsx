import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { CATEGORY_LABEL, getShopCatalog } from "@/lib/storefront/shop-catalog";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { GiftBoxBanner } from "@/components/storefront/gift-box-banner";
import { ShopPromoBanner } from "@/components/storefront/shop/shop-promo-banner";
import { ShopExplorer } from "@/components/storefront/shop/shop-explorer";

type Params = { sort?: string; page?: string; moment?: string; offer?: string };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${CATEGORY_LABEL[slug] ?? "Shop"} — MIQAT` };
}

/** Category pages share the search & filter layout, with the category pre-selected. */
export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Params>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const supabase = await createClient();

  const { data: category } = await supabase.from("categories").select("id, name, slug, description").eq("slug", slug).maybeSingle();
  if (!category) notFound();

  const [categories, catalog] = await Promise.all([getCategoriesWithCounts(supabase), getShopCatalog(supabase)]);
  const label = CATEGORY_LABEL[category.slug] ?? category.name;

  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <div className="flex w-full flex-col gap-10 px-5 pb-20 pt-6 md:px-10 md:pt-10 lg:px-20">
          <ShopPromoBanner />
          <ShopExplorer
            key={category.slug}
            catalog={catalog}
            title={label}
            subtitle={category.description ?? undefined}
            initial={{ category: category.slug, sort: sp.sort, moment: sp.moment, offer: sp.offer, page: Number(sp.page) || 1 }}
          />
        </div>
        <GiftBoxBanner />
      </main>
      <Footer />
    </>
  );
}
