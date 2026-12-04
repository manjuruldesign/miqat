"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bag2,
  BagHappy,
  Book,
  BookSaved,
  Cake,
  Candle,
  ColorSwatch,
  Coffee,
  Crown1,
  Cup,
  Diamonds,
  Drop,
  Gift,
  Heart,
  Moon,
  ShoppingBag,
  Star1,
  Watch,
  ArrowDown2,
  type Icon,
} from "iconsax-react";
import type { ListingCategory } from "@/lib/storefront/listing";

type SubItem = { label: string; icon: Icon };

type FeaturedProduct = {
  name: string;
  price: number;
  compareAtPrice: number;
  rating: number;
  badge: string;
};

type MegaMenuEntry = {
  subItems: SubItem[];
  featured: FeaturedProduct;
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
    featured: { name: "The Sealed Nectar · Hardcover", price: 950, compareAtPrice: 1100, rating: 4.8, badge: "14% off" },
  },
  watches: {
    subItems: [
      { label: "Men's watches", icon: Watch },
      { label: "Women's watches", icon: Diamonds },
      { label: "Leather strap", icon: ColorSwatch },
      { label: "Chronograph", icon: Crown1 },
      { label: "Gift sets", icon: Gift },
    ],
    featured: { name: "Al-Fajr Steel Chronograph", price: 4500, compareAtPrice: 5200, rating: 4.7, badge: "13% off" },
  },
  foods: {
    subItems: [
      { label: "Dates & honey", icon: Drop },
      { label: "Nuts & dried fruit", icon: Cake },
      { label: "Beverages", icon: Coffee },
      { label: "Snacks", icon: Cup },
      { label: "Gift hampers", icon: Gift },
    ],
    featured: { name: "Medjool Dates · Premium 1kg", price: 850, compareAtPrice: 980, rating: 4.9, badge: "13% off" },
  },
  "panjabi-clothing": {
    subItems: [
      { label: "Panjabi", icon: ShoppingBag },
      { label: "Thobe & jubba", icon: Bag2 },
      { label: "Modest wear", icon: ColorSwatch },
      { label: "Kids' fashion", icon: Star1 },
      { label: "Accessories", icon: Diamonds },
    ],
    featured: { name: "Signature Maroon Panjabi", price: 2200, compareAtPrice: 2600, rating: 4.6, badge: "15% off" },
  },
  "attar-fragrances": {
    subItems: [
      { label: "Oud attars", icon: Drop },
      { label: "Floral attars", icon: Candle },
      { label: "Musk", icon: Moon },
      { label: "Gift sets", icon: Gift },
      { label: "Travel size", icon: Bag2 },
    ],
    featured: { name: "Oud Al Layl Attar · 6ml", price: 1250, compareAtPrice: 1470, rating: 4.8, badge: "15% off" },
  },
  "islamic-gifts": {
    subItems: [
      { label: "Prayer essentials", icon: Moon },
      { label: "Gift hampers", icon: Gift },
      { label: "Home décor", icon: Candle },
      { label: "Kids' gifts", icon: Star1 },
      { label: "Corporate gifting", icon: Crown1 },
    ],
    featured: { name: "The Gifting Edit", price: 3200, compareAtPrice: 3720, rating: 4.7, badge: "14% off" },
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

export function MegaMenuNav({ categories = [] }: { categories?: ListingCategory[] }) {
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
        const category = categories.find((c) => c.slug === item.slug);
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
                className="absolute left-0 top-[calc(100%+14px)] z-50 flex w-[572px] items-start gap-4 rounded-[32px] border-[0.3px] border-[var(--color-border-default,#e1e4ea)] bg-white px-2 pb-4 pt-2 shadow-[0px_40px_48px_0px_rgba(88,92,95,0.2)]"
                onMouseEnter={() => openNow(item.slug)}
              >
                <div className="flex flex-1 flex-col items-start">
                  {entry.subItems.map((sub) => {
                    const SubIcon = sub.icon;
                    return (
                      <Link
                        key={sub.label}
                        href={`/category/${item.slug}`}
                        className="group flex w-full items-center gap-2 rounded-2xl p-4 text-[#525866] transition-colors hover:bg-[var(--color-background-secondary,#f5f7fa)] hover:text-[#181b25]"
                      >
                        <SubIcon size={16} variant="Linear" className="shrink-0" />
                        <span className="text-base tracking-[-0.1px]">{sub.label}</span>
                      </Link>
                    );
                  })}
                  {category && (
                    <Link
                      href={`/category/${item.slug}`}
                      className="mt-1 flex w-full items-center justify-between rounded-2xl px-4 py-2 text-xs text-[var(--color-brand-text,#750d2e)]"
                    >
                      View all {category.count} products
                    </Link>
                  )}
                </div>

                <div className="flex shrink-0 flex-col gap-3 pb-2 pr-2 pt-2">
                  <div className="relative size-[248px] overflow-hidden rounded-[24px] bg-[#f3f3f4]">
                    <div className="absolute left-0 top-0 flex w-full items-start justify-between p-3">
                      <span className="flex h-7 items-center justify-center rounded-full bg-[var(--color-brand-background,#89122e)] px-3 text-sm font-medium text-white">
                        {entry.featured.badge}
                      </span>
                      <button
                        type="button"
                        aria-label="Add to wishlist"
                        className="flex size-10 items-center justify-center rounded-full border border-[#e4e3e5] bg-white shadow-[0px_1px_2px_0px_rgba(0,0,0,0.1)]"
                      >
                        <Heart size={20} variant="Linear" />
                      </button>
                    </div>
                  </div>
                  <div className="flex w-full flex-col gap-2 px-1">
                    <p className="truncate text-base font-medium text-[#0c0a20]">{entry.featured.name}</p>
                    <div className="flex items-center gap-1 text-xs">
                      <Star1 size={14} variant="Bold" className="text-[#89122e]" />
                      <span className="font-medium text-[#0c0a20]">{entry.featured.rating}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-medium tracking-[-0.1px] text-[#0c0a20]">
                          {formatBDT(entry.featured.price)}
                        </span>
                        <span className="text-sm text-[#d54033] line-through">
                          {formatBDT(entry.featured.compareAtPrice)}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label="Add to bag"
                        className="flex size-8 items-center justify-center rounded-full border border-[#e4e3e5] bg-white"
                      >
                        <BagHappy size={20} variant="Linear" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
