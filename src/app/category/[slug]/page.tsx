import { getCategoriesCached, getShopCatalogCached } from "@/lib/storefront/cached";
import { sharingImageFor, sharingMeta } from "@/lib/content/store";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isHiddenCategory } from "@/lib/storefront/hidden-categories";
import { createClient } from "@/lib/supabase/server";
import { CATEGORY_LABEL } from "@/lib/storefront/shop-catalog";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { GiftBoxBanner } from "@/components/storefront/gift-box-banner";
import { ShopPromoBanner } from "@/components/storefront/shop/shop-promo-banner";
import { ShopExplorer } from "@/components/storefront/shop/shop-explorer";

type Params = { sort?: string; page?: string; moment?: string; offer?: string; strap?: string };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const label = CATEGORY_LABEL[slug] ?? "Products";
  const title = slug === "watches" ? "Genuine watches price in Bangladesh | MIQAT" : `${label} | MIQAT`;
  const description =
    slug === "watches"
      ? "Genuine brand watches for men, checked by hand before they ship. Cash on delivery all over Bangladesh."
      : `${label} from MIQAT. Cash on delivery all over Bangladesh.`;
  return {
    title,
    description,
    alternates: { canonical: `/category/${slug}` },
    ...(await sharingMeta(`/category/${slug}`, { title, description }, await sharingImageFor("/search"))),
  };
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
  if (!category || isHiddenCategory(category.slug)) notFound();

  const [categories, catalog] = await Promise.all([getCategoriesCached(), getShopCatalogCached()]);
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
            initial={{ category: category.slug, sort: sp.sort, moment: sp.moment, offer: sp.offer, strap: sp.strap, page: Number(sp.page) || 1 }}
          />
        </div>
        <GiftBoxBanner />
      </main>
      <Footer />
    </>
  );
}
