import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { FaqView } from "@/components/storefront/about/faq-view";

export const metadata: Metadata = {
  title: "FAQs — MIQAT",
  description: "Quick answers about orders, delivery, payment, returns and MIQAT points.",
};

export default async function Page() {
  const supabase = await createClient();
  const categories = await getCategoriesWithCounts(supabase);
  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <FaqView />
      </main>
      <Footer />
    </>
  );
}
