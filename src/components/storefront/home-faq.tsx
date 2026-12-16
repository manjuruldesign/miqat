"use client";

import { useState } from "react";
import Link from "next/link";
import { Add, ArrowRight, Minus } from "@/lib/iconsax";
import { useDeliveryRules } from "@/components/storefront/store-config";
import { CONTACT } from "@/lib/storefront/contact";

/** Four short answers on the homepage; the full list lives on /faqs. Keep them in line with that page. */
export function HomeFaq() {
  const rules = useDeliveryRules();
  const items = [
    {
      q: "Are your watches genuine?",
      a: "Yes. We only sell genuine brand watches, and each listing names the brand that made it.",
    },
    {
      q: "How do I pay?",
      a: "Cash on delivery. Open the box, check your watch, then pay the courier.",
    },
    {
      q: "How long does delivery take?",
      a: `${rules.eta(rules.zones[0]?.key ?? "inside")} days anywhere in Bangladesh. Delivery is a flat ৳${rules.flatFee}, and free when you buy ${rules.freeWatches} watches.`,
    },
    {
      q: "Can I send a watch as a gift?",
      a: "Yes. You can add our hand-packed gift box to any watch.",
    },
  ];
  const [open, setOpen] = useState(0);

  return (
    <section className="flex w-full flex-col gap-6 bg-white px-5 py-12 md:gap-10 md:px-10 md:py-16 lg:flex-row lg:gap-16 lg:px-20 lg:py-20">
      <div className="flex flex-col items-start gap-4 lg:w-[38%]">
        <h2 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.28px] text-[#0c0a20] md:text-[28px]">
          Questions, answered
        </h2>
        <Link href="/faqs" className="group flex items-center gap-3 text-base font-medium leading-[1.5] text-[#750d2f] md:text-lg">
          See all FAQs
          <span className="flex size-6 items-center justify-center rounded-full bg-[#fff5f0] transition-transform group-hover:translate-x-0.5">
            <ArrowRight data-motion="slide" size={16} variant="Linear" />
          </span>
        </Link>
        <p className="mt-2 max-w-[420px] text-base leading-7 text-[#525866]">
          Didn&apos;t find your answer? Message us and we&apos;ll reply on WhatsApp.
        </p>
        <WhatsAppButton className="mt-auto hidden pt-8 lg:flex" />
      </div>
      <div className="flex flex-1 flex-col">
        {items.map((it, i) => {
          const isOpen = open === i;
          return (
            <div key={it.q} className="border-b border-[#e1e4ea] first:border-t">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium leading-6 text-[#181b25] md:text-lg"
              >
                {it.q}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f4f4f4] text-[#181b25]">
                  {isOpen ? <Minus size={16} variant="Linear" /> : <Add size={16} variant="Linear" />}
                </span>
              </button>
              {isOpen && <p className="pb-5 pr-12 text-base leading-6 text-[#525866]">{it.a}</p>}
            </div>
          );
        })}
        <WhatsAppButton className="flex pt-8 lg:hidden" />
      </div>
    </section>
  );
}

/** Dark pill that opens a WhatsApp chat with Miqat. */
function WhatsAppButton({ className }: { className: string }) {
  return (
    <div className={className}>
      <a
        href={`${CONTACT.whatsappHref}?text=${encodeURIComponent("Assalamu alaikum, I have a question about your watches.")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-14 items-center justify-center gap-3 rounded-full bg-[#161616] px-7 text-base font-medium leading-6 text-white outline-none transition-colors hover:bg-[#2a2a2a] focus-visible:ring-2 focus-visible:ring-[#89122e] focus-visible:ring-offset-2"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-6 shrink-0" fill="#25D366">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
        </svg>
        Message us on WhatsApp
      </a>
    </div>
  );
}
