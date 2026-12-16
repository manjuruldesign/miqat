import { getCategoriesCached, getShopCatalogCached } from "@/lib/storefront/cached";
import type { Metadata } from "next";
import { getSavedDelivery } from "@/lib/storefront/saved-address";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { CartView } from "@/components/storefront/cart/cart-view";

export const metadata: Metadata = { title: "Cart | MIQAT" };

const SUGGEST = ["fresh-attar-daytime", "oud-al-layl-attar-6ml", "poedagar-p930-steel", "the-fragrance-duo-bundle", "poedagar-908-leather-white", "signature-gift-box"];

/** Figma "MIQAT / Account / 08 Cart" (4440:11759). */
export default async function CartPage() {
  const [categories, catalog, saved] = await Promise.all([getCategoriesCached(), getShopCatalogCached(), getSavedDelivery()]);
  const bySlug = new Map(catalog.map((p) => [p.slug, p]));
  const suggestions = SUGGEST.map((s) => bySlug.get(s)).filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col gap-6 px-4 pb-24 pt-6 sm:px-5 md:gap-9 md:px-10 md:pt-8 lg:px-20">
        <CartView
          suggestions={suggestions}
          giftBox={bySlug.get("signature-gift-box") ?? null}
          place={saved?.area && saved.district ? `${saved.area}, ${saved.district}` : null}
          savedZone={saved?.district && saved.district !== "Dhaka" ? "outside" : "inside"}
        />
      </main>
      <Footer />
    </>
  );
}
