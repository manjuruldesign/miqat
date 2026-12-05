import { getCategoriesCached } from "@/lib/storefront/cached";
import type { Metadata } from "next";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { JournalView } from "@/components/storefront/about/journal-view";

export const metadata: Metadata = {
  title: "Journal — MIQAT",
  description: "Reading lists, guides and gentle reminders for living your faith a little more fully, every day.",
};

export default async function Page() {
  const categories = await getCategoriesCached();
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
