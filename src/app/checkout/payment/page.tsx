import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { getCategoriesCached } from "@/lib/storefront/cached";
import { createClient } from "@/lib/supabase/server";
import { CloseCircle, InfoCircle, TickCircle } from "@/lib/iconsax";
import { formatBDT } from "@/lib/storefront/account";

export const metadata: Metadata = { title: "Payment — MIQAT", robots: { index: false } };
export const dynamic = "force-dynamic";

type View = { tone: "ok" | "warn" | "bad"; title: string; body: string; retry: boolean };

const VIEWS: Record<string, View> = {
  paid: { tone: "ok", title: "Payment received", body: "Thank you. Your order is paid and we'll start packing it.", retry: false },
  risk_review: { tone: "warn", title: "Payment received, being checked", body: "SSLCommerz asked us to double-check this payment. We'll confirm your order shortly; there's nothing you need to do.", retry: false },
  amount_mismatch: { tone: "warn", title: "Payment received, being checked", body: "The amount paid doesn't match your order. We'll call you to sort it out.", retry: false },
  failed: { tone: "bad", title: "Payment didn't go through", body: "Your bank declined the payment. Nothing was charged. You can try again or choose another method.", retry: true },
  cancelled: { tone: "bad", title: "Payment cancelled", body: "You cancelled the payment, so nothing was charged. Your order is saved; pay when you're ready.", retry: true },
  expired: { tone: "bad", title: "Payment timed out", body: "The payment page expired before it was finished. Nothing was charged.", retry: true },
  unattempted: { tone: "bad", title: "Payment not started", body: "No payment method was chosen on the payment page. Your order is saved.", retry: true },
  rejected: { tone: "bad", title: "Payment not accepted", body: "We couldn't accept this payment. We'll contact you about your order.", retry: false },
};
const WAITING: View = { tone: "warn", title: "Confirming your payment", body: "We're waiting for SSLCommerz to confirm the payment. This page updates when you refresh; you'll also see it in My orders.", retry: false };

export default async function PaymentResultPage({ searchParams }: { searchParams: Promise<{ ref?: string; result?: string }> }) {
  const { ref, result } = await searchParams;
  const [categories, supabase] = await Promise.all([getCategoriesCached(), createClient()]);
  const { data: p } = ref
    ? await supabase.from("payment_transactions").select("status, amount, order_id, orders(order_no)").eq("tran_id", ref.slice(0, 60)).maybeSingle()
    : { data: null };
  const o = p?.orders as { order_no: number } | { order_no: number }[] | null | undefined;
  const orderNo = (Array.isArray(o) ? o[0] : o)?.order_no;
  const view = p ? (VIEWS[p.status] ?? WAITING) : result === "success" ? WAITING : result === "cancel" ? VIEWS.cancelled : result === "fail" ? VIEWS.failed : WAITING;
  const Icon = view.tone === "ok" ? TickCircle : view.tone === "bad" ? CloseCircle : InfoCircle;
  const iconTone = view.tone === "ok" ? "text-[#1fa565] bg-[#e7f7ef]" : view.tone === "bad" ? "text-[#d54033] bg-[#fdecea]" : "text-[#b46a00] bg-[#fff4e0]";

  return (
    <>
      <Navbar categories={categories} />
      <main className="flex w-full flex-1 justify-center px-4 py-16 sm:px-5 md:px-10">
        <section className="flex w-full max-w-[520px] flex-col items-center gap-5 rounded-3xl bg-white p-8 text-center shadow-[0_2px_12px_rgba(24,27,37,0.06)]">
          <span className={`flex size-14 items-center justify-center rounded-full ${iconTone}`}>
            <Icon size={28} variant="Bold" color="currentColor" />
          </span>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-medium leading-8 text-[#181b25]">{view.title}</h1>
            <p className="text-base leading-6 text-[#525866]">{view.body}</p>
          </div>
          {p ? (
            <p className="text-sm text-[#717784]">
              {orderNo ? `Order MQ-${orderNo} · ` : ""}
              {formatBDT(Number(p.amount))}
            </p>
          ) : null}
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            {view.retry && p ? (
              <Link href={`/checkout/pay?order=${p.order_id}`} className="flex h-12 flex-1 items-center justify-center rounded-full bg-[#89122e] px-5 text-base font-medium text-white hover:bg-[#750d2e]">
                Try again
              </Link>
            ) : null}
            <Link href="/account/orders" className="flex h-12 flex-1 items-center justify-center rounded-full border border-[#e1e4ea] px-5 text-base font-medium text-[#181b25] hover:bg-[#f5f7fa]">
              My orders
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
