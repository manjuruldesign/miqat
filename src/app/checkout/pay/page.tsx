import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { getCategoriesCached } from "@/lib/storefront/cached";
import { startOnlinePayment } from "@/lib/payments/actions";

export const metadata: Metadata = { title: "Pay for your order — MIQAT", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Opens a fresh SSLCommerz payment for an unpaid order: "Try again", "Pay now" and staff payment links land here. */
export default async function PayOrderPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  if (!order || !/^[0-9a-f-]{36}$/i.test(order)) redirect("/account/orders");
  const res = await startOnlinePayment(order);
  if (res.ok && res.data) redirect(res.data.url);
  if (!res.ok && res.error.startsWith("Please log in")) redirect(`/login?next=${encodeURIComponent(`/checkout/pay?order=${order}`)}`);
  const categories = await getCategoriesCached();
  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-1 justify-center px-4 py-16">
        <section className="flex w-full max-w-[520px] flex-col items-center gap-4 rounded-3xl bg-white p-8 text-center shadow-[0_2px_12px_rgba(24,27,37,0.06)]">
          <h1 className="text-2xl font-medium leading-8 text-[#181b25]">We couldn&apos;t open the payment page</h1>
          <p className="text-base leading-6 text-[#525866]">{res.ok ? "Please try again in a moment." : res.error}</p>
          <Link href="/account/orders" className="flex h-12 w-full items-center justify-center rounded-full border border-[#e1e4ea] px-5 text-base font-medium text-[#181b25] hover:bg-[#f5f7fa]">
            My orders
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
