import { seoFor } from "@/lib/content/store";
import { getCategoriesCached } from "@/lib/storefront/cached";
import type { Metadata } from "next";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { FaqView } from "@/components/storefront/about/faq-view";

export async function generateMetadata(): Promise<Metadata> {
  const base = {
  title: "FAQs — MIQAT",
  description: "Quick answers about orders, delivery, payment, returns and MIQAT points.",
};
  return { ...base, ...(await seoFor("/faqs", { title: base.title, description: base.description })) };
}

export default async function Page() {
  const categories = await getCategoriesCached();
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
