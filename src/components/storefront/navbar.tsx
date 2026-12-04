import { MiqatLogo } from "@/components/icons";
import { NavIconButton } from "./nav-icon-button";
import { BagIcon, HeartIcon } from "./nav-icons";
import Link from "next/link";
import { AccountMenu } from "@/components/storefront/account-menu";
import { MobileNav } from "@/components/storefront/mobile-nav";
import { SearchBar, SearchTrigger } from "@/components/storefront/search-bar";
import { AnnouncementBanner } from "@/components/storefront/announcement-banner";
import { MegaMenuNav } from "@/components/storefront/mega-menu";
import type { ListingCategory } from "@/lib/storefront/listing";
import { HideWhileSearching, NavbarRow } from "@/components/storefront/navbar-search-context";

export function Navbar({ categories = [] }: { categories?: ListingCategory[] }) {
  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top announcement banner */}
      <AnnouncementBanner />

      {/* Main navbar */}
      <NavbarRow>
        <Link
          href="/"
          className="flex h-7 shrink-0 items-center lg:w-[300px] lg:group-data-[search-open]/nav:w-[276px]"
          aria-label="MIQAT home"
        >
          <MiqatLogo height={28} />
        </Link>

        <HideWhileSearching>
          <MegaMenuNav categories={categories} />
        </HideWhileSearching>

        <SearchBar categories={categories} />

        <div className="flex items-center justify-end gap-1.5 sm:gap-2 lg:w-[300px] lg:group-data-[search-open]/nav:w-auto">
          <SearchTrigger />
          <NavIconButton href="/account/wishlist" label="Wishlist" icon={<HeartIcon />} count={9} />
          <NavIconButton href="/checkout" label="Cart" icon={<BagIcon />} count={4} />

          <AccountMenu />
          <MobileNav categories={categories} />
        </div>
      </NavbarRow>
    </header>
  );
}
