import { getCategoriesCached } from "@/lib/storefront/cached";
import type { Metadata } from "next";
import { LEGAL_DOCS } from "@/lib/storefront/legal";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { LegalPage } from "@/components/storefront/legal/legal-page";

const doc = LEGAL_DOCS["returns-exchanges"];

export const metadata: Metadata = { title: `${doc.title} — MIQAT`, description: doc.intro };

export default async function Page() {
  const categories = await getCategoriesCached();
  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col">
        <LegalPage doc={doc} />
      </main>
      <Footer />
    </>
  );
}
