"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Add, Heart } from "@/lib/iconsax";
import { isViewerSignedIn, toggleWishlist, useBag } from "@/components/storefront/bag-store";
import type { WishItem } from "@/lib/storefront/bag";

/**
 * Wishlist heart for product cards: the same logic as the listing page card
 * (guests go to sign-in first, signed-in shoppers toggle the item).
 */
export function CardWishlistButton({ item, className = "" }: { item: WishItem; className?: string }) {
  const router = useRouter();
  const { wishlist } = useBag();
  const liked = wishlist.some((w) => w.slug === item.slug);

  function like() {
    if (!isViewerSignedIn()) return router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    toggleWishlist(item);
  }

  return (
    <button
      type="button"
      onClick={like}
      aria-pressed={liked}
      aria-label={liked ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
      className={`flex size-10 items-center justify-center rounded-full border border-[#e4e3e5] bg-white text-[#0c0a20] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.1)] transition-colors hover:text-[#89122e] ${className}`}
    >
      <Heart size={20} variant={liked ? "Bold" : "Linear"} color={liked ? "#89122e" : "currentColor"} />
    </button>
  );
}

/** The round "+" from the live product cards: opens the product page, where the shopper picks an option and adds it. */
export function CardAddLink({ slug, name }: { slug: string; name: string }) {
  return (
    <Link
      href={`/product/${slug}`}
      aria-label={`${name}, অপশন বেছে নিন`}
      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#e1e4ea] bg-white text-[#0c0a20] transition-colors duration-200 hover:border-[#89122e] hover:bg-[#89122e] hover:text-white"
    >
      <Add data-motion="grow" size={20} variant="Linear" />
    </Link>
  );
}
