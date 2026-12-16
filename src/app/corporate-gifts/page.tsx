import type { Metadata } from "next";
import Link from "next/link";
import { getCategoriesCached } from "@/lib/storefront/cached";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { CONTACT } from "@/lib/storefront/contact";

export const metadata: Metadata = {
  title: "Corporate gifts | MIQAT",
  description: "Watches as gifts for your team or clients. Message us on WhatsApp for team and bulk orders.",
};

const WA_HREF = `${CONTACT.whatsappHref}?text=${encodeURIComponent("Assalamu alaikum, I'd like to ask about corporate gifts for my team.")}`;

export default async function Page() {
  const categories = await getCategoriesCached();
  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-col items-center px-4 py-16 md:py-24">
        <div className="flex w-full max-w-[720px] flex-col items-center gap-6 rounded-[32px] border border-[#e1e4ea] bg-white px-6 py-12 text-center md:px-12 md:py-16">
          <div className="flex flex-col gap-3 tracking-[-0.1px]">
            <h1 className="text-[28px] font-medium leading-9 text-[#181b25] md:text-4xl md:leading-[44px]">Corporate gifts</h1>
            <p className="text-base leading-6 text-[#525866] md:text-lg md:leading-7">
              Gifting watches to your team or clients? Tell us how many and when, and we&apos;ll put the order together for you.
            </p>
          </div>
          <a
            href={WA_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-14 items-center justify-center gap-2 rounded-full bg-[#89122e] px-6 text-base font-medium leading-6 tracking-[-0.1px] text-white transition-colors hover:bg-[#750d2e]"
          >
            Chat with us on WhatsApp
          </a>
          <Link href="/category/watches" className="text-sm font-medium leading-5 text-[#525866] transition-colors hover:text-[#181b25]">
            See all watches
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
