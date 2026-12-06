import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@/lib/iconsax";
import type { StorefrontProduct } from "@/lib/storefront/products";
import { AddBundleButton } from "./add-bundle-button";

export const BUNDLE_SLUGS = [
  "the-ramadan-reset-bundle",
  "the-gifting-edit-bundle",
  "the-fragrance-duo-bundle",
  "the-iftar-table-bundle",
] as const;

/** Sum of the items bought separately — shown struck through next to the bundle price. */
const COMPARE_AT: Record<string, number> = {
  "the-ramadan-reset-bundle": 2900,
  "the-gifting-edit-bundle": 3720,
  "the-fragrance-duo-bundle": 2400,
  "the-iftar-table-bundle": 3070,
};

/* Photography: replace these with the Figma bundle shots once supplied. */
const MEDIA: Record<string, string> = {
  "the-ramadan-reset-bundle": "/home/categories/books.png",
  "the-gifting-edit-bundle": "/home/categories/gifts.png",
  "the-fragrance-duo-bundle": "/home/categories/fragrance.png",
  "the-iftar-table-bundle": "/home/categories/foods.png",
};

const COMPACT_BUNDLES = [
  { slug: "the-gifting-edit-bundle", name: "The Gifting Edit", description: "Attar · Hardcover read · Raw honey · Prayer cap" },
  { slug: "the-fragrance-duo-bundle", name: "The Fragrance Duo", description: "Oud Al Layl for evening · A fresh attar for the day" },
  { slug: "the-iftar-table-bundle", name: "The Iftar Table", description: "Medjool dates · Raw honey · Signature gift box" },
];

const RAMADAN_RESET_CONTENTS = [
  { name: "The Sealed Nectar", meta: "Hardcover", thumb: "/home/categories/books.png" },
  { name: "Don’t Be Sad", meta: "Hardcover", thumb: "/home/categories/books.png" },
  { name: "The Seekers Journal", meta: "Guided journal", thumb: "/home/picks/the-seekers-journal.png" },
  { name: "Wooden tasbih", meta: "33 beads", thumb: "/home/categories/gifts.png" },
];

const bdt = (v: number) => `৳${v.toLocaleString("en-US")}`;

function SavePill({ price, compareAt }: { price: number | null; compareAt: number }) {
  if (price === null || compareAt <= price) return null;
  return (
    <span className="whitespace-nowrap rounded-full bg-[#fdf1f4] px-2 py-0.5 text-xs font-medium leading-4 tracking-[-0.1px] text-[#750d2e]">
      Save {bdt(compareAt - price)}
    </span>
  );
}

/** Figma "Section 07 — Signature Bundles" (4333:14483). */
export function BundlesSection({ products }: { products: StorefrontProduct[] }) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const featuredSlug = "the-ramadan-reset-bundle";
  const featured = bySlug.get(featuredSlug);
  const featuredPrice = featured?.price ?? null;

  return (
    <section id="bundles" className="w-full scroll-mt-28 px-4 py-10 sm:px-5 md:px-10 md:py-14 lg:px-20 lg:py-20">
      {/* Row — Signature bundles */}
      <div className="mb-8 flex flex-col items-start gap-4 md:mb-12 md:flex-row md:items-center md:justify-between">
        <div className="flex max-w-[560px] flex-col gap-2 tracking-[-0.1px]">
          <h2 className="text-[26px] font-medium leading-[34px] text-[#181b25] md:text-[30px] md:leading-[38px]">Signature bundles</h2>
          <p className="text-base leading-6 text-[#525866]">Considered sets built around a moment — priced together, packed together.</p>
        </div>
        <Link
          href="/search?offer=bundles"
          className="flex shrink-0 items-center gap-2 h-14 whitespace-nowrap rounded-full border border-[#e1e4ea] bg-white px-5 text-base font-medium leading-6 text-[#181b25] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#f5f7fa]"
        >
          Shop all bundles
          <ArrowRight size={20} variant="Linear" color="currentColor" />
        </Link>
      </div>

      {/* Bundles layout */}
      <div className="flex flex-col gap-6 xl:flex-row xl:items-stretch">
        {/* Featured bundle — 4541:34139 */}
        <article className="flex w-full flex-col overflow-hidden rounded-3xl border border-[#e1e4ea] bg-white p-2 xl:w-[632px] xl:shrink-0">
          <div className="relative h-[220px] w-full overflow-hidden rounded-[20px] bg-[#f2f5f8] sm:h-[280px] md:h-[320px]">
            <Image src={MEDIA[featuredSlug]} alt="The Ramadan Reset bundle" fill sizes="(min-width: 1280px) 616px, 100vw" className="object-cover" />
            <div className="absolute left-4 top-4 flex gap-2 md:left-6 md:top-6">
              <span className="rounded-full bg-[#89122e] px-2 py-0.5 text-xs font-medium leading-4 text-white">Seasonal pick</span>
              <span className="rounded-full border border-[#e1e4ea] bg-white px-2 py-0.5 text-xs font-medium leading-4 text-[#525866]">4 items</span>
            </div>
          </div>
          <div className="flex flex-col gap-6 p-4 sm:p-6">
            <Link href={`/product/${featuredSlug}`} className="group flex flex-col gap-2 tracking-[-0.1px]">
              <h3 className="text-2xl font-medium leading-8 text-[#181b25] group-hover:underline">The Ramadan Reset</h3>
              <p className="text-base leading-6 text-[#525866]">
                Everything for a month of intention — two reflection reads, a guided daily journal and a wooden tasbih.
              </p>
            </Link>

            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium leading-5 tracking-[-0.1px] text-[#717784]">What’s inside</p>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {RAMADAN_RESET_CONTENTS.map((item) => (
                  <li key={item.name} className="flex items-center gap-3 rounded-xl bg-[#f5f7fa] py-2 pl-2 pr-3">
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-[#f2f5f8]">
                      <Image src={item.thumb} alt="" fill sizes="44px" className="object-cover" />
                    </span>
                    <span className="flex min-w-0 flex-col font-medium tracking-[-0.1px]">
                      <span className="truncate text-sm leading-5 text-[#181b25]">{item.name}</span>
                      <span className="truncate text-xs leading-4 text-[#717784]">{item.meta}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="h-px w-full bg-[#f2f5f8]" />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-0.5 tracking-[-0.1px]">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-2xl font-medium leading-8 text-[#d54033]">{featuredPrice !== null ? bdt(featuredPrice) : "—"}</span>
                  <s className="text-base leading-6 text-[#99a0ae]">{bdt(COMPARE_AT[featuredSlug])}</s>
                  <SavePill price={featuredPrice} compareAt={COMPARE_AT[featuredSlug]} />
                </div>
                <p className="text-xs font-medium leading-4 text-[#717784]">Bundle price vs. buying each item separately</p>
              </div>
              <AddBundleButton
                slug={featuredSlug}
                name="The Ramadan Reset"
                price={featuredPrice}
                compareAt={COMPARE_AT[featuredSlug]}
                image={MEDIA[featuredSlug]}
                variant="primary"
                label="Add bundle to bag"
              />
            </div>
          </div>
        </article>

        {/* More bundles — Bundle Card / Compact (4334:12086) */}
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {COMPACT_BUNDLES.map((b) => {
            const price = bySlug.get(b.slug)?.price ?? null;
            const compareAt = COMPARE_AT[b.slug];
            return (
              <article
                key={b.slug}
                className="flex flex-1 flex-col gap-4 rounded-3xl border border-[#e1e4ea] bg-white p-2 sm:flex-row sm:gap-6 sm:pr-6"
              >
                <Link
                  href={`/product/${b.slug}`}
                  className="relative h-[180px] w-full shrink-0 overflow-hidden rounded-[20px] bg-[#f2f5f8] sm:h-auto sm:min-h-[180px] sm:w-[180px] md:w-[204px]"
                >
                  <Image src={MEDIA[b.slug]} alt={b.name} fill sizes="(min-width: 768px) 204px, (min-width: 640px) 180px, 100vw" className="object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 px-2 pb-2 sm:px-0 sm:py-4">
                  <div className="flex flex-col gap-2 tracking-[-0.1px]">
                    <div className="flex items-start justify-between gap-3">
                      <Link href={`/product/${b.slug}`} className="text-xl font-medium leading-[30px] text-[#181b25] hover:underline">
                        {b.name}
                      </Link>
                      <span className="pt-1.5">
                        <SavePill price={price} compareAt={compareAt} />
                      </span>
                    </div>
                    <p className="text-sm leading-5 text-[#717784]">{b.description}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 whitespace-nowrap tracking-[-0.1px]">
                      <span className="text-xl font-medium leading-[30px] text-[#d54033]">{price !== null ? bdt(price) : "—"}</span>
                      <s className="text-sm leading-5 text-[#99a0ae]">{bdt(compareAt)}</s>
                    </div>
                    <AddBundleButton slug={b.slug} name={b.name} price={price} compareAt={compareAt} image={MEDIA[b.slug]} label="Add" />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
