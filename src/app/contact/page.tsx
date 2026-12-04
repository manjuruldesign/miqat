import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { isContactTopic } from "@/lib/storefront/contact";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { ContactView } from "@/components/storefront/about/contact-view";

export const metadata: Metadata = {
  title: "Contact us — MIQAT",
  description:
    "Questions about an order, a product or a gift? Call, WhatsApp, email or message the MIQAT team. A real person replies, usually within a few hours.",
};

type Props = { searchParams: Promise<{ topic?: string }> };

export default async function Page({ searchParams }: Props) {
  const { topic } = await searchParams;
  const supabase = await createClient();
  const categories = await getCategoriesWithCounts(supabase);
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
