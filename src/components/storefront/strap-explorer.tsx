"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Bag } from "@/lib/iconsax";
import type { ShopProduct } from "@/lib/storefront/shop-catalog";
import { LAUNCH_OFFER_LABEL } from "@/lib/storefront/offers";

type Strap = {
  key: string;
  tab: string;
  title: string;
  label: string;
  description: string;
  /** Matched against the product name and its variant labels. */
  match: RegExp;
  gradient: string;
};

/**
 * Strap types shown as tabs. There is no strap field on products yet, so a watch
 * belongs to a strap when its name or a variant label says so (for example
 * "Brown leather" or "Stainless bracelet").
 */
const STRAPS: Strap[] = [
  {
    key: "leather",
    tab: "Leather",
    title: "Leather",
    label: "উষ্ণ, ক্লাসিক লুক",
    description: "চামড়ার strap হাতে নরম লাগে আর পরতে পরতে নিজের মতো করে বসে যায়। অফিস, দাওয়াত বা জুমার দিন, সব জায়গায় মানিয়ে যায়।",
    match: /leather|চামড়া/i,
    gradient: "bg-[radial-gradient(120%_120%_at_0%_0%,#7b5539_0%,#4b2d1b_55%,#24140b_100%)]",
  },
  {
    key: "stainless",
    tab: "Stainless steel",
    title: "Stainless steel",
    label: "মজবুত, ঝকঝকে ফিনিশ",
    description: "স্টিলের strap মজবুত, পরিষ্কার রাখা সহজ আর প্রতিদিনের ব্যবহারে ঝকঝকে দেখায়। একটু ফর্মাল, একটু আধুনিক।",
    match: /stainless|bracelet|chain|mesh|metal strap|স্টিল/i,
    gradient: "bg-[radial-gradient(120%_120%_at_0%_0%,#a3a9b0_0%,#5d636a_55%,#272a2e_100%)]",
  },
];

function formatBDT(value: number) {
  return `৳${value.toLocaleString("en-US")}`;
}

export function StrapExplorer({ products }: { products: ShopProduct[] }) {
  const [activeKey, setActiveKey] = useState(STRAPS[0].key);
  const strap = STRAPS.find((s) => s.key === activeKey) ?? STRAPS[0];
  const items = products
    .filter((p) => p.inStock && strap.match.test(`${p.name} ${p.variantLabels.join(" ")}`))
    .slice(0, 3);

  return (
    <section
      aria-labelledby="strap-title"
      className="flex w-full flex-col gap-6 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,#fff5f0_57.75%),linear-gradient(90deg,#fff_0%,#fff_100%)] px-5 pb-14 pt-12 md:gap-10 md:px-10 md:pb-16 md:pt-16 lg:gap-12 lg:px-20 lg:pb-20 lg:pt-20"
    >
      <h2 id="strap-title" className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.28px] text-[#0c0a20] md:text-[28px]">
        Shop by strap
      </h2>

      {/* White card on the soft gradient, like the old weekly picks. */}
      <div className="grid gap-6 rounded-[24px] bg-white p-4 md:rounded-[32px] md:p-6 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:p-8">
        <div
          className={`relative flex aspect-[4/3] w-full flex-col justify-end overflow-hidden rounded-[24px] p-6 transition-[background] duration-500 md:p-10 lg:aspect-auto lg:min-h-[520px] ${strap.gradient}`}
        >
          <p className="font-display text-[48px] font-medium leading-[0.95] tracking-[-1px] text-white md:text-[72px] lg:text-[88px]">
            {strap.title}
          </p>
          <span className="mt-4 w-fit rounded-md border border-white/60 px-3 py-1 text-sm font-medium text-white">{strap.label}</span>
        </div>

        <div className="flex min-w-0 flex-col gap-6 md:gap-8">
          <div role="tablist" aria-label="Strap" className="flex flex-wrap gap-2">
            {STRAPS.map((s) => {
              const selected = s.key === strap.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="strap-panel"
                  onClick={() => setActiveKey(s.key)}
                  className={`h-11 shrink-0 whitespace-nowrap rounded-full px-5 text-sm font-medium transition-colors md:text-base ${
                    selected ? "bg-[#750d2f] text-white hover:bg-[#89122e]" : "bg-[#f3f3f4] text-[#0c0a20] hover:bg-[#e9e9eb]"
                  }`}
                >
                  {s.tab}
                </button>
              );
            })}
          </div>

          <div id="strap-panel" role="tabpanel" className="flex flex-col gap-6 md:gap-8">
            <p className="text-base leading-[1.6] text-[#525866] md:text-lg">{strap.description}</p>

            {items.length > 0 ? (
              <ul className="grid grid-cols-3 gap-2 sm:gap-4">
                {items.map((p) => (
                  <li key={p.id} className="min-w-0">
                    <Link href={`/product/${p.slug}`} className="group flex flex-col gap-2 md:gap-3">
                      <span className="relative block aspect-square w-full overflow-hidden rounded-[16px] bg-[#f4f4f4]">
                        {p.image ? (
                          <Image
                            src={p.image}
                            alt={p.name}
                            fill
                            sizes="(min-width: 1024px) 15vw, 33vw"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center text-[#cacfd8]">
                            <Bag size={32} variant="Linear" />
                          </span>
                        )}
                        {p.offerEndsAt && (
                          <span className="absolute left-2 top-2 rounded-full bg-[#89122e] px-2 py-0.5 text-[10px] font-medium text-white md:text-xs">
                            {LAUNCH_OFFER_LABEL}
                          </span>
                        )}
                      </span>
                      <span className="line-clamp-2 text-xs font-medium text-[#181b25] group-hover:underline md:text-sm">{p.name}</span>
                      {p.price !== null && (
                        <span className="flex flex-wrap items-center gap-x-2">
                          <span className="text-xs font-medium text-[#d54033] md:text-sm">{formatBDT(p.price)}</span>
                          {p.compareAt !== null && p.compareAt > p.price && (
                            <s className="text-xs text-[#99a0ae]">{formatBDT(p.compareAt)}</s>
                          )}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-[16px] bg-[#f9f9f9] px-5 py-8 text-center text-sm text-[#6d6c79] md:text-base">
                এই strap-এর কালেকশন শিগগিরই আসছে।
              </p>
            )}

            <Link
              href="/category/watches"
              className="group flex w-fit items-center gap-3 text-base font-medium leading-[1.5] text-[#750d2f] md:text-lg"
            >
              সব দেখুন
              <span className="flex size-6 items-center justify-center rounded-full bg-[#fff5f0] transition-transform group-hover:translate-x-0.5">
                <ArrowRight data-motion="slide" size={16} variant="Linear" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
