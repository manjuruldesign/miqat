import { seoFor } from "@/lib/content/store";
import { getCategoriesCached } from "@/lib/storefront/cached";
import type { Metadata } from "next";
import { isContactTopic } from "@/lib/storefront/contact";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { ContactView } from "@/components/storefront/about/contact-view";

export async function generateMetadata(): Promise<Metadata> {
  const base = {
  title: "Contact us — MIQAT",
  description:
    "Questions about an order, a product or a gift? Call, WhatsApp, email or message the MIQAT team. A real person replies, usually within a few hours.",
};
  return { ...base, ...(await seoFor("/contact", { title: base.title, description: base.description })) };
}

type Props = { searchParams: Promise<{ topic?: string }> };

export default async function Page({ searchParams }: Props) {
  const { topic } = await searchParams;
  const categories = await getCategoriesCached();
  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <ContactView topic={isContactTopic(topic) ? topic : "order"} />
      </main>
      <Footer />
    </>
  );
}
