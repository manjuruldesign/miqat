import Link from "next/link";
import { Call, MessageText, Sms } from "@/lib/iconsax";
import { PageHeader } from "@/components/storefront/account/ui";

const FAQ = [
  { q: "When will my order arrive?", a: "Inside Dhaka in 2–3 days, outside Dhaka in 3–5 days. We call to confirm before dispatch." },
  { q: "Can I pay on delivery?", a: "Yes — cash on delivery works across Bangladesh. bKash, Nagad and cards are also accepted." },
  { q: "How do returns work?", a: "Tell us within 7 days of delivery. Unopened items can be returned or exchanged." },
  { q: "How do MIQAT points work?", a: "You earn 1 point per ৳100 spent. Each point is worth ৳1 — use up to 20% of an order." },
];

export default function HelpPage() {
  return (
    <>
      <PageHeader title="Help & support" subtitle="Real people, quick replies — usually within the hour, 10am to 8pm." />
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: Call, title: "Call us", body: "+880 1848-302978", href: "tel:+8801848302978" },
          { icon: Sms, title: "Email", body: "hellomiqat@gmail.com", href: "mailto:hellomiqat@gmail.com" },
          { icon: MessageText, title: "WhatsApp", body: "The fastest way to reach us", href: "https://wa.me/8801848302978" },
          { icon: Sms, title: "Send a message", body: "Use our contact form — we reply within 24 hours", href: "/contact" },
        ].map((c) => {
          const IconC = c.icon;
          const inner = (
            <>
              <span className="flex size-10 items-center justify-center rounded-full bg-[#fdf1f4] text-[#89122e]">
                <IconC size={20} variant="Linear" />
              </span>
              <span className="text-base font-medium text-[#181b25]">{c.title}</span>
              <span className="text-sm text-[#525866]">{c.body}</span>
            </>
          );
          return c.href ? (
            <a key={c.title} href={c.href} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="flex flex-col gap-2 rounded-[20px] border border-[#e1e4ea] p-6 transition-colors hover:border-[#f2a39e]">
              {inner}
            </a>
          ) : (
            <div key={c.title} className="flex flex-col gap-2 rounded-[20px] border border-[#e1e4ea] p-6">
              {inner}
            </div>
          );
        })}
      </div>
      <section className="flex w-full flex-col rounded-[20px] border border-[#e1e4ea] px-6 pb-2 pt-6">
        <h2 className="pb-2 text-lg font-medium text-[#181b25]">Common questions</h2>
        {FAQ.map((f, i) => (
          <details key={f.q} className={`group py-4 ${i ? "border-t border-[#f2f5f8]" : ""}`}>
            <summary className="flex cursor-pointer list-none items-center justify-between text-base font-medium text-[#181b25]">
              {f.q}
              <span className="text-xl text-[#717784] transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="pt-2 text-sm leading-5 text-[#525866]">{f.a}</p>
          </details>
        ))}
      </section>
      <p className="text-sm text-[#525866]">
        Looking for an order? <Link href="/account/orders" className="font-medium text-[#750d2e] hover:underline">Go to My orders</Link>
        {" · "}More answers in our <Link href="/faqs" className="font-medium text-[#750d2e] hover:underline">FAQs</Link>
      </p>
    </>
  );
}
