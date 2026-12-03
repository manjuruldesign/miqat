import Link from "next/link";
import {
  ArrowSwapHorizontal,
  Bag2,
  Flash,
  Heart,
  Profile,
  SearchNormal1,
} from "iconsax-react";

const NAV_LINKS = [
  { label: "Books", slug: "islamic-books" },
  { label: "Watches", slug: "watches" },
  { label: "Foods", slug: "foods" },
  { label: "Fashion", slug: "panjabi-clothing" },
  { label: "Fragrance", slug: "attar-fragrances" },
  { label: "Gift items", slug: "islamic-gifts" },
];

export function Navbar() {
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
      <div className="flex w-full items-center justify-between gap-6 border-b border-[var(--color-border-default,#e1e4ea)] bg-white px-20 py-5">
        <Link href="/" className="font-display text-xl font-medium tracking-[-0.2px] text-[var(--color-greyscale-900,#0c0a20)]">
          MIQAT
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.slug}
              href={`/category/${item.slug}`}
              className="flex items-center gap-1 text-xs text-[var(--color-text-secondary,#525866)] transition-colors hover:text-[var(--color-text-primary,#181b25)]"
            >
              {item.label}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Search"
            className="flex size-10 items-center justify-center rounded-full bg-[var(--color-greyscale-10,#f9f9f9)] text-[var(--color-greyscale-900,#0c0a20)]"
          >
            <SearchNormal1 size={18} variant="Linear" />
          </button>
          <button
            type="button"
            aria-label="Wishlist"
            className="relative flex size-10 items-center justify-center rounded-full bg-[var(--color-greyscale-10,#f9f9f9)] text-[var(--color-greyscale-900,#0c0a20)]"
          >
            <Heart size={18} variant="Linear" />
            <span className="absolute -right-1 -top-1 flex size-[18px] items-center justify-center rounded-full bg-[var(--color-primary-400,#b84050)] text-[10px] font-medium text-white">
              9
            </span>
          </button>
          <button
            type="button"
            aria-label="Cart"
            className="relative flex size-10 items-center justify-center rounded-full bg-[var(--color-greyscale-10,#f9f9f9)] text-[var(--color-greyscale-900,#0c0a20)]"
          >
            <Bag2 size={18} variant="Linear" />
            <span className="absolute -right-1 -top-1 flex size-[18px] items-center justify-center rounded-full bg-[var(--color-primary-400,#b84050)] text-[10px] font-medium text-white">
              4
            </span>
          </button>

          <div className="ml-1 hidden items-center gap-2 sm:flex">
            <div className="flex items-center gap-1 rounded-full bg-[var(--color-greyscale-10,#f9f9f9)] px-3 py-2 text-xs font-medium text-[var(--color-greyscale-900,#0c0a20)]">
              <Flash size={14} variant="Bold" className="text-[var(--color-primary-500,#89122e)]" />
              340 points
            </div>
            <button
              type="button"
              className="flex items-center gap-1 rounded-full bg-[var(--color-greyscale-10,#f9f9f9)] px-3 py-2 text-[var(--color-greyscale-900,#0c0a20)]"
              aria-label="Account"
            >
              <Profile size={16} variant="Linear" />
              <ArrowSwapHorizontal size={14} variant="Linear" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
