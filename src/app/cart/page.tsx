import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { getShopCatalog } from "@/lib/storefront/shop-catalog";
import { getAccountViewer } from "@/lib/storefront/account-viewer";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { AccountBanner } from "@/components/storefront/account/account-banner";
import { CartView } from "@/components/storefront/cart/cart-view";

export const metadata: Metadata = { title: "Your cart — MIQAT" };

const SUGGEST = ["raw-sundarbans-honey-500g", "wooden-tasbih-33-beads", "velvet-prayer-mat-maroon", "prayer-cap", "medjool-dates-1kg", "fresh-attar-daytime"];

/** Figma "MIQAT / Account / 08 Cart" (4440:11759). */
export default async function CartPage() {
  const supabase = await createClient();
  const [categories, catalog, viewer] = await Promise.all([getCategoriesWithCounts(supabase), getShopCatalog(supabase), getAccountViewer()]);
  const bySlug = new Map(catalog.map((p) => [p.slug, p]));
  const suggestions = SUGGEST.map((s) => bySlug.get(s)).filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col gap-9 px-5 pb-24 pt-8 md:px-10 lg:px-20">
        {viewer.signedIn && <AccountBanner fullName={viewer.fullName} />}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm leading-5 tracking-[-0.1px] text-[#717784]">
          <Link href="/" className="hover:text-[#181b25]">
            Home
          </Link>
          <span aria-hidden>/</span>
          <span aria-current="page" className="font-medium text-[#181b25]">
            Cart
          </span>
        </nav>
        <CartView suggestions={suggestions} giftBox={bySlug.get("signature-gift-box") ?? null} />
      </main>
      <Footer />
    </>
  );
}
