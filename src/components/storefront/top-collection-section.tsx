import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bag } from "@/lib/iconsax";
import { LAUNCH_OFFER_LABEL } from "@/lib/storefront/offers";
import { CardAddLink, CardWishlistButton } from "./card-actions";

function formatBDT(value: number) {
  return `৳${value.toLocaleString("en-US")}`;
}

type CollectionProduct = {
  id: string;
  slug: string;
  name: string;
  price: number | null;
  compareAt: number | null;
  /** Set while a launch offer runs: the badge reads "Launch offer". */
  offerEndsAt?: string | null;
  image: string | null;
};

/** Homepage product row: large cards, three per row on desktop. Used by Top collections and Everyday picks. */
export function TopCollectionSection({ products, title = "Top collections" }: { products: CollectionProduct[]; title?: string }) {
  if (products.length === 0) return null;

  return (
    <section className="flex w-full flex-col gap-6 bg-white px-5 pb-8 pt-12 md:gap-10 md:px-10 md:pb-10 md:pt-16 lg:gap-12 lg:px-20 lg:pb-12 lg:pt-20">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.28px] text-[#0c0a20] md:text-[28px]">
          {title}
        </h2>
        <Link href="/search" className="group flex items-center gap-3 text-base font-medium leading-[1.5] text-[#750d2f] md:text-lg">
          সব দেখুন
          <span className="flex size-6 items-center justify-center rounded-full bg-[#fff5f0] transition-transform group-hover:translate-x-0.5">
            <ArrowRight data-motion="slide" size={16} variant="Linear" />
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12">
        {products.map((p) => {
          const onSale = p.price !== null && p.compareAt !== null && p.compareAt > p.price;
          return (
            <div key={p.id} className="flex min-w-0 flex-col gap-3 md:gap-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#f4f4f4]">
                <Link href={`/product/${p.slug}`} aria-label={p.name} className="group absolute inset-0">
                  {p.image ? (
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="(min-width: 1024px) 33vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center text-[#cacfd8]">
                      <Bag size={56} variant="Linear" />
                    </span>
                  )}
                </Link>
                {onSale && (
                  <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[var(--color-primary-500,#89122e)] px-3 py-1 text-xs font-medium text-white md:left-4 md:top-4">
                    {p.offerEndsAt ? LAUNCH_OFFER_LABEL : "ছাড়"}
                  </span>
                )}
                <CardWishlistButton
                  item={{ slug: p.slug, name: p.name, price: p.price, compareAt: p.compareAt, image: p.image }}
                  className="absolute right-3 top-3 md:right-4 md:top-4"
                />
              </div>
              <div className="flex flex-col gap-1">
                <Link href={`/product/${p.slug}`} className="truncate text-sm font-medium text-[var(--color-text-primary,#181b25)] hover:underline md:text-lg">
                  {p.name}
                </Link>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="text-sm font-medium text-[#d54033] md:text-base">{p.price !== null ? formatBDT(p.price) : "-"}</span>
                    {onSale && <span className="text-xs text-[#99a0ae] line-through md:text-sm">{formatBDT(p.compareAt!)}</span>}
                  </div>
                  <CardAddLink slug={p.slug} name={p.name} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
