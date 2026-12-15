import Link from "next/link";
import { ArrowRight } from "@/lib/iconsax";
import type { ShopProduct } from "@/lib/storefront/shop-catalog";

/**
 * Each occasion points at the one watch that suits it best. Change `watch` to a
 * product slug to re-pick; if that product is not live, the card opens the watches page.
 */
const MOMENTS = [
  {
    key: "jumuah",
    tag: "সবচেয়ে জনপ্রিয়",
    title: "জুম্মার জন্য",
    watch: "miqat-heritage-leather",
    feature: true,
    gradient: "from-[#2a1620] via-[#4a2432] to-[#89122e]",
  },
  {
    key: "eid",
    title: "ঈদের জন্য",
    watch: "miqat-classic-steel",
    gradient: "from-[#1c1430] via-[#2c2040] to-[#1a144f]",
  },
  {
    key: "wedding",
    title: "বিয়ে ও নিকাহ",
    watch: "miqat-heritage-leather",
    gradient: "from-[#2a1818] via-[#4a2828] to-[#750d2f]",
  },
  {
    key: "gifting",
    title: "উপহারের জন্য",
    watch: "miqat-classic-steel",
    gradient: "from-[#181818] via-[#2a2420] to-[#403020]",
  },
  {
    key: "everyday",
    title: "প্রতিদিনের জন্য",
    watch: "minimalist-field-watch",
    gradient: "from-[#201614] via-[#3a241a] to-[#5c3418]",
  },
];

export function MomentsSection({ products }: { products: ShopProduct[] }) {
  const live = new Map(products.map((p) => [p.slug, p]));
  const cards = MOMENTS.map((m) => {
    const watch = live.get(m.watch);
    return { ...m, href: watch ? `/product/${watch.slug}` : "/category/watches", watchName: watch?.name ?? null };
  });
  const [feature, ...rest] = cards;

  return (
    <section className="w-full px-5 py-10 md:px-10 md:py-14 lg:px-20 lg:py-16">
      <h2 className="mb-6 font-display text-[24px] font-medium leading-[1.2] tracking-[-0.28px] text-[#0c0a20] md:mb-9 md:text-[28px]">
        Shop by occasion
      </h2>

      <div className="flex flex-col gap-4 md:gap-6 lg:flex-row">
        <Link
          href={feature.href}
          className={`group relative flex h-[360px] flex-col justify-end overflow-hidden rounded-[24px] bg-gradient-to-br p-6 md:h-[420px] md:p-8 lg:h-[600px] lg:flex-1 ${feature.gradient}`}
        >
          <div className="relative flex w-full items-end justify-between">
            <div className="flex flex-col gap-[10px]">
              <span className="w-fit rounded-full border border-white/24 bg-white/16 px-[10px] py-1 text-xs font-medium text-white">
                {feature.tag}
              </span>
              <p className="font-display text-[26px] font-medium leading-[34px] md:text-[30px] md:leading-[38px] text-white">{feature.title}</p>
              {feature.watchName && <p className="text-sm font-medium text-white">{feature.watchName}</p>}
            </div>
            <span className="flex size-12 items-center justify-center rounded-full bg-white text-[var(--color-greyscale-900,#0c0a20)]">
              <ArrowRight data-motion="slide" size={20} variant="Linear" />
            </span>
          </div>
        </Link>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:flex-1">
          {rest.map((moment) => (
            <Link
              key={moment.key}
              href={moment.href}
              className={`group relative flex min-h-[180px] flex-col justify-end overflow-hidden rounded-[24px] bg-gradient-to-br p-5 md:min-h-[220px] md:p-6 lg:h-full ${moment.gradient}`}
            >
              <div className="relative flex w-full items-end justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <p className="text-lg font-medium leading-7 text-white md:text-xl md:leading-[30px]">{moment.title}</p>
                  {moment.watchName && <p className="text-sm font-medium text-white">{moment.watchName}</p>}
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-[var(--color-greyscale-900,#0c0a20)]">
                  <ArrowRight data-motion="slide" size={18} variant="Linear" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
