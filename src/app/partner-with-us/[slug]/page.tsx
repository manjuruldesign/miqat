import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCategoriesWithCounts } from "@/lib/storefront/listing";
import { PARTNER_PAGES, getPartnerPage } from "@/lib/storefront/partners";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { PartnerView } from "@/components/storefront/partners/partner-view";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ request?: string }> };

export function generateStaticParams() {
  return PARTNER_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getPartnerPage((await params).slug);
  if (!page) return {};
  return { title: `${page.metaTitle} — MIQAT`, description: page.description };
}

export default async function Page({ params, searchParams }: Props) {
  const page = getPartnerPage((await params).slug);
  if (!page) notFound();
  const { request } = await searchParams;
  const allowed = page.mediaKit?.items.map((i) => i.title) ?? [];
  const supabase = await createClient();
  const categories = await getCategoriesWithCounts(supabase);
  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <PartnerView page={page} request={request && allowed.includes(request) ? request : undefined} />
      </main>
      <Footer />
    </>
  );
}
