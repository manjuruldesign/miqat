import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Briefcase } from "@/lib/iconsax";
import type { ShopProduct } from "@/lib/storefront/shop-catalog";

/**
 * Gift occasions, shown under the gift box banner. Each occasion points at a different watch,
 * so no watch shows twice. Change `watch` to a product slug to re-pick; if that product is not
 * live, the card opens the watches page. `image` is a transparent PNG of that watch.
 */
const MOMENTS = [
  {
    key: "eid",
    title: "For Eid",
    watch: "poedagar-908-leather-white",
    image: "/demo/hero-watch-3.png",
    gradient: "from-[#2a1620] via-[#4a2432] to-[#89122e]",
  },
  {
    key: "wedding",
    title: "Wedding & nikah",
    watch: "poedagar-p930-steel",
    image: "/demo/hero-watch-1.png",
    gradient: "from-[#1c1430] via-[#2c2040] to-[#1a144f]",
  },
  {
    key: "everyday",
    title: "For every day",
    watch: "poedagar-821-steel-black",
    image: "/demo/hero-watch-2.png",
    gradient: "from-[#201614] via-[#3a241a] to-[#5c3418]",
  },
];

function CardFooter({ title, sub, big }: { title: string; sub: string | null; big?: boolean }) {
  return (
    <div className="relative z-10 flex w-full items-end justify-between gap-2">
      <div className="flex flex-col gap-1">
        <p className={big ? "font-display text-[26px] font-medium leading-[34px] text-white md:text-[30px] md:leading-[38px]" : "text-lg font-medium leading-7 text-white md:text-xl md:leading-[30px]"}>{title}</p>
        {sub && <p className="text-sm font-medium text-white">{sub}</p>}
      </div>
      <span className={`flex shrink-0 items-center justify-center rounded-full bg-white text-[var(--color-greyscale-900,#0c0a20)] ${big ? "size-12" : "size-10"}`}>
        <ArrowRight data-motion="slide" size={big ? 20 : 18} variant="Linear" />
      </span>
    </div>
  );
}

export function MomentsSection({ products }: { products: ShopProduct[] }) {
  const live = new Map(products.map((p) => [p.slug, p]));
  const cards = MOMENTS.map((m) => {
    const watch = live.get(m.watch);
    return { ...m, href: watch ? `/product/${watch.slug}` : "/category/watches", watchName: watch?.name ?? null };
  });
  const [feature, ...rest] = cards;

  return (
    <section className="w-full px-5 py-10 md:px-10 md:py-14 lg:px-20 lg:py-16">
      <div className="flex flex-col gap-5 md:gap-8 lg:flex-row">
        <Link
          href={feature.href}
          className={`group relative flex h-[400px] flex-col justify-end overflow-hidden rounded-[24px] bg-gradient-to-br p-6 md:h-[480px] md:p-8 lg:h-[700px] lg:flex-1 ${feature.gradient}`}
        >
          <Image
            src={feature.image}
            alt=""
            aria-hidden
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-contain object-[50%_25%] p-6 transition-transform duration-500 group-hover:scale-[1.03] md:p-10 lg:object-[50%_30%] lg:pb-24"
          />
          <CardFooter title={feature.title} sub={feature.watchName} big />
        </Link>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:gap-8 lg:flex-1">
          {rest.map((m) => (
            <Link
              key={m.key}
              href={m.href}
              className={`group relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[24px] bg-gradient-to-br p-5 md:p-6 lg:h-full ${m.gradient}`}
            >
              <Image
                src={m.image}
                alt=""
                aria-hidden
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-contain object-top p-4 pb-20 transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <CardFooter title={m.title} sub={m.watchName} />
            </Link>
          ))}
          <Link
            href="/corporate-gifts"
            className="group relative flex min-h-[220px] flex-col justify-between gap-6 overflow-hidden rounded-[24px] bg-[#f5f2ec] p-5 sm:col-span-2 md:p-6"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-[#89122e] text-white">
              <Briefcase size={24} variant="Linear" />
            </span>
            <div className="flex w-full items-end justify-between gap-2">
              <div className="flex flex-col gap-1">
                <p className="text-lg font-medium leading-7 text-[#181b25] md:text-xl md:leading-[30px]">Corporate gifts</p>
                <p className="text-sm font-medium text-[#525866]">Watches for your team or clients, packed and delivered.</p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#89122e] text-white">
                <ArrowRight data-motion="slide" size={18} variant="Linear" />
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
