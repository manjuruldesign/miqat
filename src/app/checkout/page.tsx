import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { ToastProvider } from "@/components/storefront/account/ui";
import { CheckoutView } from "@/components/storefront/checkout/checkout-view";

export const metadata: Metadata = { title: "Checkout — MIQAT" };

/** Items come from the shopper's bag (navbar cart); the order is priced again on the server. */
export default async function CheckoutPage() {
  const supabase = await createClient();
  const categories = await getCategoriesWithCounts(supabase);

  return (
    <ToastProvider>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col px-5 pb-24 pt-8 md:px-10 lg:px-20">
        <CheckoutView />
      </main>
      <Footer />
    </ToastProvider>
  );
}
