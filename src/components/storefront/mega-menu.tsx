"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Add, Award, Bag2, BagHappy, Book, BookSaved, Cake, Candle, ColorSwatch, Coffee, Crown1, Cup, Diamonds, Drop, Gift, Heart, Moon, ShoppingBag, Star1, Watch, ArrowDown2 } from "@/lib/iconsax";
import type { Icon } from "iconsax-react";
import type { ListingCategory } from "@/lib/storefront/listing";

type SubItem = { label: string; icon: Icon };

/** Real catalog product shown on the right of each menu (fetched server-side by slug). */
export type MegaFeatured = {
  name: string;
  slug: string;
  price: number | null;
  compareAtPrice: number | null;
  image: string | null;
  /** Average rating; only shown when real reviews exist. */
  rating?: number | null;
};

type MegaMenuEntry = {
  subItems: SubItem[];
};

const MEGA_MENU: Record<string, MegaMenuEntry> = {
  "islamic-books": {
    subItems: [
      { label: "Quran & tafsir", icon: BookSaved },
      { label: "Seerah & history", icon: Book },
      { label: "Self improvement", icon: Award },
      { label: "Islamic lifestyle", icon: Moon },
      { label: "Kids' books", icon: Star1 },
    ],
  },
  watches: {
    subItems: [
      { label: "Men's watches", icon: Watch },
      { label: "Women's watches", icon: Diamonds },
      { label: "Leather strap", icon: ColorSwatch },
      { label: "Chronograph", icon: Crown1 },
      { label: "Gift sets", icon: Gift },
    ],
  },
  foods: {
    subItems: [
      { label: "Dates & honey", icon: Drop },
      { label: "Nuts & dried fruit", icon: Cake },
      { label: "Beverages", icon: Coffee },
      { label: "Snacks", icon: Cup },
      { label: "Gift hampers", icon: Gift },
    ],
  },
  "panjabi-clothing": {
    subItems: [
      { label: "Panjabi", icon: ShoppingBag },
      { label: "Thobe & jubba", icon: Bag2 },
      { label: "Modest wear", icon: ColorSwatch },
      { label: "Kids' fashion", icon: Star1 },
      { label: "Accessories", icon: Diamonds },
    ],
  },
  "attar-fragrances": {
    subItems: [
      { label: "Oud attars", icon: Drop },
      { label: "Floral attars", icon: Candle },
      { label: "Musk", icon: Moon },
      { label: "Gift sets", icon: Gift },
      { label: "Travel size", icon: Bag2 },
    ],
  },
  "islamic-gifts": {
    subItems: [
      { label: "Prayer essentials", icon: Moon },
      { label: "Gift hampers", icon: Gift },
      { label: "Home décor", icon: Candle },
      { label: "Kids' gifts", icon: Star1 },
      { label: "Corporate gifting", icon: Crown1 },
    ],
  },
};

function formatBDT(value: number) {
  return `৳${value.toLocaleString("en-US")}`;
}

const NAV_LINKS = [
  { label: "Books", slug: "islamic-books" },
  { label: "Watches", slug: "watches" },
  { label: "Foods", slug: "foods" },
  { label: "Fashion", slug: "panjabi-clothing" },
  { label: "Fragrance", slug: "attar-fragrances" },
  { label: "Gift items", slug: "islamic-gifts" },
];

/** Featured product per menu, in the same order as NAV_LINKS. */
export const MEGA_FEATURED_SLUGS: Record<string, string> = {
  "islamic-books": "the-seerah-companion",
  watches: "minimalist-field-watch",
  foods: "medjool-dates-1kg",
  "panjabi-clothing": "charcoal-everyday-panjabi",
  "attar-fragrances": "oud-al-layl-attar-6ml",
  "islamic-gifts": "the-gifting-edit-bundle",
};

/** Figma star assets: full and half (the half keeps the pale right side). */
function Rating({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center" aria-label={`Rated ${value} out of 5`} role="img">
        {Array.from({ length: 5 }, (_, i) => {
          const fill = value - i;
          const src = fill >= 0.75 ? "/icons/star-full.svg" : fill >= 0.25 ? "/icons/star-half.svg" : null;
          return src ? (
            // eslint-disable-next-line @next/next/no-img-element -- supplied Figma star SVGs
            <img key={i} src={src} alt="" width={16} height={16} className="size-4" />
          ) : (
            <span key={i} className="size-4" />
          );
        })}
      </div>
      <span className="text-xs font-medium text-[#0c0a20]">{value.toFixed(1)}</span>
    </div>
  );
}

export function MegaMenuNav({
  featured = {},
}: {
  categories?: ListingCategory[];
  featured?: Record<string, MegaFeatured | undefined>;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function scheduleClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 120);
  }

  function openNow(slug: string) {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(slug);
  }

  return (
    <nav
      className="relative hidden items-center lg:flex"
      onMouseLeave={scheduleClose}
    >
      {NAV_LINKS.map((item) => {
        const isOpen = open === item.slug;
        const entry = MEGA_MENU[item.slug];
        const feat = featured[item.slug];
        return (
          <div key={item.slug} className="relative" onMouseEnter={() => openNow(item.slug)}>
            <Link
              href={`/category/${item.slug}`}
              className={`flex items-center gap-[2px] rounded-xl py-2.5 pl-3 pr-2.5 text-xs tracking-[-0.12px] transition-colors ${
                isOpen ? "bg-[#f5f7fa] text-[#181b25]" : "text-[#525866] hover:bg-[#f9f9f9] hover:text-[#181b25]"
              }`}
            >
              {item.label}
              <ArrowDown2
                size={16}
                variant="Linear"
                className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </Link>

            {isOpen && entry && (
              <div
                className="absolute left-0 top-[calc(100%+14px)] z-50 flex w-[572px] items-start gap-4 rounded-[32px] border-[0.3px] border-[#e1e4ea] bg-white px-2 pb-4 pt-2 shadow-[0px_40px_96px_-8px_rgba(88,92,95,0.2)]"
                onMouseEnter={() => openNow(item.slug)}
              >
                <div className="flex min-w-0 flex-1 flex-col items-start">
                  {entry.subItems.map((sub) => {
                    const SubIcon = sub.icon;
                    return (
                      <Link
                        key={sub.label}
                        href={`/category/${item.slug}`}
                        onClick={() => setOpen(null)}
                        className="flex w-full items-center gap-2 rounded-2xl p-4 text-[#525866] transition-colors hover:bg-[#f5f7fa] hover:text-[#181b25]"
                      >
                        <SubIcon size={16} variant="Linear" className="shrink-0" />
                        <span className="text-base leading-6 tracking-[-0.1px]">{sub.label}</span>
                      </Link>
                    );
                  })}
                </div>

                {feat && <FeaturedCard product={feat} onNavigate={() => setOpen(null)} />}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

function FeaturedCard({ product, onNavigate }: { product: MegaFeatured; onNavigate: () => void }) {
  const [liked, setLiked] = useState(false);
  const onSale = product.compareAtPrice !== null && product.price !== null && product.compareAtPrice > product.price;
  const off = onSale ? Math.round((1 - product.price! / product.compareAtPrice!) * 100) : 0;
  const href = `/product/${product.slug}`;
  return (
    <div className="flex w-[248px] shrink-0 flex-col gap-3">
      <div className="relative size-[248px] overflow-hidden rounded-[24px] bg-[#f3f3f4]">
        <Link href={href} onClick={onNavigate} aria-label={product.name} className="group absolute inset-0">
          {product.image ? (
            <Image src={product.image} alt={product.name} fill sizes="248px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
          ) : (
            <span className="flex size-full items-center justify-center text-[#cacfd8]">
              <BagHappy size={48} variant="Linear" />
            </span>
          )}
        </Link>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          {onSale ? (
            <span className="flex h-7 items-center rounded-full bg-[#89122e] px-3 text-sm font-medium text-white">{off}% off</span>
          ) : (
            <span />
          )}
          <button
            type="button"
            aria-pressed={liked}
            aria-label={liked ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            onClick={() => setLiked((v) => !v)}
            className="pointer-events-auto flex size-10 items-center justify-center rounded-full border border-[#e4e3e5] bg-white text-[#0c0a20] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.1)] hover:text-[#89122e]"
          >
            <Heart size={20} variant={liked ? "Bold" : "Linear"} className={liked ? "text-[#89122e]" : ""} />
          </button>
        </div>
      </div>
      <div className="flex w-full flex-col gap-2 px-1">
        <Link href={href} onClick={onNavigate} className="truncate px-0.5 text-base font-medium leading-6 text-[#0c0a20] hover:text-[#750d2e]">
          {product.name}
        </Link>
        {typeof product.rating === "number" && <Rating value={product.rating} />}
        <div className="flex items-center justify-between pl-0.5 pr-1">
          <div className="flex items-center gap-2 tracking-[-0.1px]">
            <span className={`text-lg font-medium leading-7 ${onSale ? "text-[#d54033]" : "text-[#0c0a20]"}`}>
              {product.price !== null ? formatBDT(product.price) : "—"}
            </span>
            {onSale && <s className="text-sm leading-5 text-[#99a0ae]">{formatBDT(product.compareAtPrice!)}</s>}
          </div>
          <Link
            href={href}
            onClick={onNavigate}
            aria-label={`Choose options for ${product.name}`}
            className="flex size-8 items-center justify-center rounded-full border border-[#e4e3e5] bg-white text-[#0c0a20] transition-colors hover:border-[#89122e] hover:text-[#89122e]"
          >
            <Add size={18} variant="Linear" />
          </Link>
        </div>
      </div>
    </div>
  );
}
