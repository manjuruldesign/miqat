import Image from "next/image";
import Link from "next/link";
import { Bag2, Heart } from "@/lib/iconsax";
import { AccountMenu } from "@/components/storefront/account-menu";
import { MobileNav } from "@/components/storefront/mobile-nav";
import { SearchBar } from "@/components/storefront/search-bar";
import { AnnouncementBanner } from "@/components/storefront/announcement-banner";
import { MegaMenuNav } from "@/components/storefront/mega-menu";
import type { ListingCategory } from "@/lib/storefront/listing";

export function Navbar({ categories = [] }: { categories?: ListingCategory[] }) {
  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top announcement banner */}
      <AnnouncementBanner />

      {/* Main navbar */}
      <div className="flex w-full items-center justify-between border-b border-[#f3f3f4] bg-white px-5 py-3 md:px-10 lg:px-20 lg:py-4">
        <Link href="/" className="flex h-7 shrink-0 items-center lg:w-[300px]" aria-label="MIQAT home">
          <Image src="/logo.png" alt="MIQAT" width={58} height={28} priority unoptimized />
        </Link>

        <MegaMenuNav categories={categories} />

        <div className="flex items-center justify-end gap-1.5 sm:gap-2 lg:w-[300px]">
          <SearchBar categories={categories} />

          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="relative flex size-10 items-center justify-center rounded-full bg-[#f9f9f9] text-[#0c0a20]"
          >
            <Heart size={20} variant="Linear" />
            <span className="absolute -right-1 -top-1 flex size-3 items-center justify-center rounded-full bg-[#b84050] text-[7px] font-semibold text-white">
              9
            </span>
          </Link>
          <Link
            href="/checkout"
            aria-label="Cart"
            className="relative flex size-10 items-center justify-center rounded-full bg-[#f9f9f9] text-[#0c0a20]"
          >
            <Bag2 size={20} variant="Linear" />
            <span className="absolute -right-1 -top-1 flex size-3 items-center justify-center rounded-full bg-[#b84050] text-[7px] font-semibold text-white">
              4
            </span>
          </Link>

          <AccountMenu />
          <MobileNav categories={categories} />
        </div>
      </div>
    </header>
  );
}
