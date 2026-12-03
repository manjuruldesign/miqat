import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown2,
  ArrowSwapVertical,
  Bag2,
  Heart,
  MagicStar,
  Profile,
} from "iconsax-react";
import { SearchBar } from "@/components/storefront/search-bar";
import type { ListingCategory } from "@/lib/storefront/listing";

const NAV_LINKS = [
  { label: "Books", slug: "islamic-books" },
  { label: "Watches", slug: "watches" },
  { label: "Foods", slug: "foods" },
  { label: "Fashion", slug: "panjabi-clothing" },
  { label: "Fragrance", slug: "attar-fragrances" },
  { label: "Gift items", slug: "islamic-gifts" },
];

export function Navbar({ categories = [] }: { categories?: ListingCategory[] }) {
  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top announcement banner */}
      <div className="flex w-full items-center justify-center gap-3 bg-[var(--color-greyscale-900,#0c0a20)] px-4 py-[10px] text-center">
        <span className="rounded-full bg-gradient-to-r from-[#f9d65c] to-[#e8a93a] px-2 py-[2px] text-[10px] font-medium tracking-[-0.1px] text-[#3a2a06]">
          NEW
        </span>
        <p className="text-sm tracking-[-0.1px] text-white">
          The Ramadan edit is here · Cash on delivery across Bangladesh
        </p>
      </div>

      {/* Main navbar */}
      <div className="flex w-full items-center justify-between border-b border-[#f3f3f4] bg-white px-20 py-4">
        <Link href="/" className="flex h-7 w-[300px] items-center" aria-label="MIQAT home">
          <Image src="/logo.png" alt="MIQAT" width={58} height={28} priority unoptimized />
        </Link>

        <nav className="hidden items-center lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.slug}
              href={`/category/${item.slug}`}
              className="flex items-center gap-[2px] rounded-xl py-2.5 pl-3 pr-2.5 text-xs tracking-[-0.12px] text-[#525866] transition-colors hover:bg-[#f9f9f9] hover:text-[#181b25]"
            >
              {item.label}
              <ArrowDown2 size={16} variant="Linear" />
            </Link>
          ))}
        </nav>

        <div className="flex w-[300px] items-center justify-end gap-2">
          <SearchBar categories={categories} />

          <button
            type="button"
            aria-label="Wishlist"
            className="relative flex size-10 items-center justify-center rounded-full bg-[#f9f9f9] text-[#0c0a20]"
          >
            <Heart size={20} variant="Linear" />
            <span className="absolute -right-1 -top-1 flex size-3 items-center justify-center rounded-full bg-[#b84050] text-[7px] font-semibold text-white">
              9
            </span>
          </button>
          <button
            type="button"
            aria-label="Cart"
            className="relative flex size-10 items-center justify-center rounded-full bg-[#f9f9f9] text-[#0c0a20]"
          >
            <Bag2 size={20} variant="Linear" />
            <span className="absolute -right-1 -top-1 flex size-3 items-center justify-center rounded-full bg-[#b84050] text-[7px] font-semibold text-white">
              4
            </span>
          </button>

          <div className="hidden items-center gap-px sm:flex">
            <div className="flex h-10 items-center gap-2 rounded-l-full bg-[#f9f9f9] px-[13px]">
              <MagicStar size={20} variant="Bold" className="text-[#89122e]" />
              <p className="whitespace-nowrap text-xs tracking-[0.24px] text-black">340 points</p>
            </div>
            <button
              type="button"
              className="flex h-10 items-center gap-1 rounded-r-full bg-[#f9f9f9] pl-2.5 pr-3 text-[#0c0a20]"
              aria-label="Account"
            >
              <Profile size={20} variant="Linear" />
              <ArrowSwapVertical size={14} variant="Linear" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
