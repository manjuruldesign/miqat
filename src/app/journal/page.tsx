import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { JournalView } from "@/components/storefront/about/journal-view";

export const metadata: Metadata = {
  title: "Journal — MIQAT",
  description: "Reading lists, guides and gentle reminders for living your faith a little more fully, every day.",
};

export default async function Page() {
  const supabase = await createClient();
  const categories = await getCategoriesWithCounts(supabase);
  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <JournalView />
      </main>
      <Footer />
    </>
  );
}
