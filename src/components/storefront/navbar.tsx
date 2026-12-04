import { MiqatLogo } from "@/components/icons";
import { NavIconButton } from "./nav-icon-button";
import { BagIcon, HeartIcon } from "./nav-icons";
import Link from "next/link";
import { AccountMenu, type Viewer } from "@/components/storefront/account-menu";
import { createClient } from "@/lib/supabase/server";
import { MobileNav } from "@/components/storefront/mobile-nav";
import { SearchBar, SearchTrigger } from "@/components/storefront/search-bar";
import { AnnouncementBanner } from "@/components/storefront/announcement-banner";
import { MegaMenuNav } from "@/components/storefront/mega-menu";
import type { ListingCategory } from "@/lib/storefront/listing";
import { HideWhileSearching, NavbarRow } from "@/components/storefront/navbar-search-context";

async function getViewer(): Promise<Viewer> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    const u = data.user;
    if (!u) return { name: "", email: "", signedIn: false };
    const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
    const name =
      (typeof meta.full_name === "string" && meta.full_name) ||
      (typeof meta.name === "string" && meta.name) ||
      u.email?.split("@")[0] ||
      "MIQAT member";
    return { name, email: u.email ?? "", signedIn: true };
  } catch {
    return { name: "", email: "", signedIn: false };
  }
}

export async function Navbar({ categories = [] }: { categories?: ListingCategory[] }) {
  const viewer = await getViewer();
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
          <NavIconButton href="/account/wishlist" label="Wishlist" icon={<HeartIcon />} count={viewer.signedIn ? 9 : 0} showZero />
          <NavIconButton href="/checkout" label="Cart" icon={<BagIcon />} count={viewer.signedIn ? 4 : 0} showZero />

          <AccountMenu viewer={viewer} />
          <MobileNav categories={categories} />
        </div>
      </NavbarRow>
    </header>
  );
}
