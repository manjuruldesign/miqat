import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { COMPARE_AT } from "@/lib/storefront/compare-at";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { ToastProvider } from "@/components/storefront/account/ui";
import { CheckoutView, type CheckoutItem } from "@/components/storefront/checkout/checkout-view";

export const metadata: Metadata = { title: "Checkout — MIQAT" };

/** Demo bag (matches the Figma checkout) — prices come live from the catalog. */
const BAG = [
  { slug: "oud-al-layl-attar-6ml", qty: 1 },
  { slug: "the-seekers-journal", qty: 1 },
  { slug: "medjool-dates-1kg", qty: 2 },
];

export default async function CheckoutPage() {
  const supabase = await createClient();
  const [categories, { data }] = await Promise.all([
    getCategoriesWithCounts(supabase),
    supabase
      .from("products")
      .select("name, slug, product_variants(variant_label, selling_price, is_active)")
      .in(
        "slug",
        BAG.map((b) => b.slug)
      )
      .eq("status", "active"),
  ]);

  const items: CheckoutItem[] = BAG.flatMap((b) => {
    const row = (data ?? []).find((r) => r.slug === b.slug);
    const variant = (row?.product_variants ?? []).find((v) => v.is_active);
    if (!row || !variant) return [];
    return [
      {
        slug: row.slug,
        name: row.name,
        variant: variant.variant_label ?? "",
        price: Number(variant.selling_price),
        compareAt: COMPARE_AT[row.slug] ?? null,
        qty: b.qty,
      },
    ];
  });

  return (
    <ToastProvider>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col px-5 pb-24 pt-8 md:px-10 lg:px-20">
        <CheckoutView items={items} />
      </main>
      <Footer />
    </ToastProvider>
  );
}
