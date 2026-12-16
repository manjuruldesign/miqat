"use client";

import { useState } from "react";
import Link from "next/link";
import { Add, ArrowRight, Minus } from "@/lib/iconsax";
import { useDeliveryRules } from "@/components/storefront/store-config";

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
      </div>
    </section>
  );
}
