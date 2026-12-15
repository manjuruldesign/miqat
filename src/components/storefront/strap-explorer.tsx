"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Bag } from "@/lib/iconsax";
import type { ShopProduct } from "@/lib/storefront/shop-catalog";
import { LAUNCH_OFFER_LABEL } from "@/lib/storefront/offers";
import { hasStrap, strapHref } from "@/lib/storefront/straps";
import { CardAddLink, CardWishlistButton } from "./card-actions";

type Strap = {
  key: string;
  tab: string;
  title: string;
  gradient: string;
};

/** Strap types shown as tabs. Which watch has which strap is worked out in lib/storefront/straps.ts. */
const STRAPS: Strap[] = [
  {
    key: "leather",
    tab: "Leather",
    title: "Leather",
    gradient: "bg-[radial-gradient(120%_120%_at_0%_0%,#7b5539_0%,#4b2d1b_55%,#24140b_100%)]",
  },
  {
    key: "stainless",
    tab: "Stainless steel",
    title: "Stainless steel",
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
    .filter((p) => p.inStock && hasStrap(p, strap.key))
    .slice(0, 2);

  return (
    <section
      aria-label="Shop by strap"
      className="flex w-full flex-col gap-6 bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,#fff5f0_57.75%),linear-gradient(90deg,#fff_0%,#fff_100%)] px-5 pb-14 pt-12 md:gap-10 md:px-10 md:pb-16 md:pt-16 lg:gap-12 lg:px-20 lg:pb-20 lg:pt-20"
    >
      {/* White card on the soft gradient, like the old weekly picks. */}
      <div className="grid gap-6 rounded-[24px] bg-white p-4 md:rounded-[32px] md:p-6 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:p-8">
        {/* The big card opens the watches page filtered to this strap. */}
        <Link
          href={strapHref(strap.key)}
          aria-label={`${strap.title} strap watches`}
          className={`group relative flex aspect-[4/3] w-full flex-col justify-end overflow-hidden rounded-[24px] p-6 transition-[background] duration-500 md:p-10 lg:aspect-auto lg:min-h-[520px] ${strap.gradient}`}
        >
          <p className="font-display text-[48px] font-medium leading-[0.95] tracking-[-1px] text-white transition-transform duration-300 group-hover:translate-x-1 md:text-[72px] lg:text-[88px]">
            {strap.title}
          </p>
        </Link>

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

          <div id="strap-panel" role="tabpanel" className="flex flex-1 flex-col gap-6 md:gap-8">
            {items.length > 0 ? (
              <ul className="grid flex-1 grid-cols-2 gap-3 sm:gap-4">
                {items.map((p) => (
                  <li key={p.id} className="flex min-w-0">
                    <div className="flex w-full flex-col gap-2 md:gap-3">
                      <div className="relative flex w-full flex-col lg:flex-1">
                        <Link href={`/product/${p.slug}`} aria-label={p.name} className="group relative block aspect-square w-full overflow-hidden rounded-[16px] bg-[#f4f4f4] lg:aspect-auto lg:min-h-[240px] lg:flex-1">
                          {p.image ? (
                            <Image
                              src={p.image}
                              alt={p.name}
                              fill
                              sizes="(min-width: 1024px) 22vw, 50vw"
                              className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                            />
                          ) : (
                            <span className="absolute inset-0 flex items-center justify-center text-[#cacfd8]">
                              <Bag size={32} variant="Linear" />
                            </span>
                          )}
                          {p.offerEndsAt && (
                            <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-[#89122e] px-2 py-0.5 text-[10px] font-medium text-white md:text-xs">
                              {LAUNCH_OFFER_LABEL}
                            </span>
                          )}
                        </Link>
                        <CardWishlistButton
                          item={{ slug: p.slug, name: p.name, price: p.price, compareAt: p.compareAt, image: p.image }}
                          className="absolute right-2 top-2 md:right-3 md:top-3"
                        />
                      </div>
                      <Link href={`/product/${p.slug}`} className="line-clamp-2 text-xs font-medium text-[#181b25] hover:underline md:text-sm">{p.name}</Link>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 flex-wrap items-center gap-x-2">
                          <span className="text-xs font-medium text-[#d54033] md:text-sm">{p.price !== null ? formatBDT(p.price) : "-"}</span>
                          {p.price !== null && p.compareAt !== null && p.compareAt > p.price && (
                            <s className="text-xs text-[#99a0ae]">{formatBDT(p.compareAt)}</s>
                          )}
                        </span>
                        <CardAddLink slug={p.slug} name={p.name} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-[16px] bg-[#f9f9f9] px-5 py-8 text-center text-sm text-[#6d6c79] md:text-base">
                এই strap-এর কালেকশন শিগগিরই আসছে।
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
