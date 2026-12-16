"use client";

import type { ComponentType, SVGProps } from "react";
import { Gift, Money, ShieldTick, Truck } from "@/lib/iconsax";
import { useDeliveryRules } from "@/components/storefront/store-config";



type Item = { icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number; variant?: string }>; text: string };

/**
 * Dark strip under the hero with store promises scrolling right to left, nonstop.
 * Delivery lines read Admin → Settings → Delivery, so they stay true when the fee changes.
 * Only add a promise the store really keeps.
 */
export function PromiseMarquee() {
  const rules = useDeliveryRules();
  const items: Item[] = [
    { icon: Money, text: "Cash on delivery all over Bangladesh" },
    { icon: ShieldTick, text: "Genuine watches, checked by hand" },
    { icon: Truck, text: `Delivery in ${rules.eta(rules.zones[0]?.key ?? "inside")} days` },
    { icon: Truck, text: `Free delivery when you buy ${rules.freeWatches} watches` },
    { icon: Gift, text: "Add a gift box to any watch" },
  ];

  // Two copies of the list side by side; the track slides by one copy's width and loops seamlessly.
  const row = (copy: number) => (
    <ul aria-hidden={copy > 0} className="flex shrink-0 items-center">
      {[...items, ...items].map(({ icon: Icon, text }, i) => (
        <li key={i} className="flex shrink-0 items-center">
          <span className="flex items-center gap-3 px-6 lg:px-8">
            <Icon size={20} variant="Linear" className="shrink-0 text-white/70" />
            <span className="whitespace-nowrap text-sm font-medium uppercase tracking-[0.04em] text-white lg:text-base">{text}</span>
          </span>
          <svg width="18" height="18" viewBox="0 0 10 10" aria-hidden className="shrink-0 text-[var(--color-primary-400,#b84050)]">
            <path d="M5 0 6.2 3.8 10 5 6.2 6.2 5 10 3.8 6.2 0 5 3.8 3.8Z" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="MIQAT promises" className="w-full overflow-hidden bg-[#161616] py-4 lg:py-5">
      <div className="promise-marquee-track flex w-max">
        {row(0)}
        {row(1)}
      </div>
    </section>
  );
}
