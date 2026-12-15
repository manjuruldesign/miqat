import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bag } from "@/lib/iconsax";
import type { ShopProduct } from "@/lib/storefront/shop-catalog";

function formatBDT(value: number) {
  return `৳${value.toLocaleString("en-US")}`;
}

/** Homepage "top collection": six products in large cards, three per row on desktop. */
export function TopCollectionSection({ products }: { products: ShopProduct[] }) {
  if (products.length === 0) return null;

  return (
    <section className="w-full bg-white px-5 py-10 md:px-10 md:py-14 lg:px-20 lg:py-16">
      <div className="mb-6 flex items-end justify-between gap-4 md:mb-10">
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-[28px] font-medium leading-tight tracking-[-0.4px] text-[var(--color-text-primary,#181b25)] md:text-[36px] lg:text-[44px]">
            সবার পছন্দের সংগ্রহ
          </h2>
          <p className="text-sm text-[var(--color-text-secondary,#525866)] md:text-base">
            যা মানুষ বারবার বেছে নিচ্ছে, নিজের জন্য আর প্রিয়জনের জন্য।
          </p>
        </div>
        <Link
          href="/search"
          className="group flex shrink-0 items-center gap-2 whitespace-nowrap border-b border-current pb-1 text-sm font-medium text-[var(--color-text-primary,#181b25)] md:text-base"
        >
          সব দেখুন
          <ArrowRight data-motion="slide" size={18} variant="Linear" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-12">
        {products.map((p) => {
          const onSale = p.price !== null && p.compareAt !== null && p.compareAt > p.price;
          return (
            <Link key={p.id} href={`/product/${p.slug}`} className="group flex min-w-0 flex-col gap-3 md:gap-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#f4f4f4]">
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
                {onSale && (
                  <span className="absolute left-3 top-3 rounded-full bg-[var(--color-primary-500,#89122e)] px-3 py-1 text-xs font-medium text-white md:left-4 md:top-4">
                    ছাড়
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <p className="truncate text-sm font-medium text-[var(--color-text-primary,#181b25)] group-hover:underline md:text-lg">
                  {p.name}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[#d54033] md:text-base">{p.price !== null ? formatBDT(p.price) : "-"}</span>
                  {onSale && <span className="text-xs text-[#99a0ae] line-through md:text-sm">{formatBDT(p.compareAt!)}</span>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
