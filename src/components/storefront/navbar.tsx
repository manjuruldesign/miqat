import { NavIconButton } from "./nav-icon-button";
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

          <NavIconButton href="/account/wishlist" label="Wishlist" icon={<Heart size={20} variant="Linear" />} count={9} />
          <NavIconButton href="/checkout" label="Cart" icon={<Bag2 size={20} variant="Linear" />} count={4} />

          <AccountMenu />
          <MobileNav categories={categories} />
        </div>
      </div>
    </header>
  );
}
