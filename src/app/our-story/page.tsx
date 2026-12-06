import { seoFor } from "@/lib/content/store";
import { getCategoriesCached } from "@/lib/storefront/cached";
import type { Metadata } from "next";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { OurStory } from "@/components/storefront/about/our-story";

export async function generateMetadata(): Promise<Metadata> {
  const base = {
  title: "Our story — MIQAT",
  description: "MIQAT brings together Islamic books, modest wear, attar, honey and meaningful gifts, chosen with care and delivered across Bangladesh.",
};
  return { ...base, ...(await seoFor("/our-story", { title: base.title, description: base.description })) };
}

export default async function Page() {
  const categories = await getCategoriesCached();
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
