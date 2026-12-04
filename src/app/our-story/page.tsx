import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { OurStory } from "@/components/storefront/about/our-story";

export const metadata: Metadata = {
  title: "Our story — MIQAT",
  description: "MIQAT brings together Islamic books, modest wear, attar, honey and meaningful gifts, chosen with care and delivered across Bangladesh.",
};

export default async function Page() {
  const supabase = await createClient();
  const categories = await getCategoriesWithCounts(supabase);
  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <OurStory />
      </main>
      <Footer />
    </>
  );
}
