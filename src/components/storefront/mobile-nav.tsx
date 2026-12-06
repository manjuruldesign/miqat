"use client";

import { StorePhone } from "@/components/storefront/store-config";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight2, Award, Bag, CloseCircle, HambergerMenu, Headphone, Heart, User } from "@/lib/iconsax";
import type { ListingCategory } from "@/lib/storefront/listing";

const NAV = [
  { label: "Books", slug: "islamic-books" },
  { label: "Watches", slug: "watches" },
  { label: "Foods", slug: "foods" },
  { label: "Fashion", slug: "panjabi-clothing" },
  { label: "Fragrance", slug: "attar-fragrances" },
  { label: "Gift items", slug: "islamic-gifts" },
];

const ACCOUNT = [
  { href: "/account", label: "My account", icon: User },
  { href: "/account/orders", label: "My orders", icon: Bag },
  { href: "/account/points", label: "MIQAT points", icon: Award },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/help", label: "Help & support", icon: Headphone },
];

/** Hamburger + slide-in drawer replacing the mega menu below the lg breakpoint. */
export function MobileNav({ categories = [] }: { categories?: ListingCategory[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex size-10 items-center justify-center rounded-full bg-[#f9f9f9] text-[#0c0a20] lg:hidden"
      >
        <HambergerMenu size={20} variant="Linear" />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="absolute inset-0 animate-[fadeIn_150ms_ease-out] bg-[rgba(12,10,32,0.5)]" onClick={() => setOpen(false)} />
            <nav className="absolute inset-y-0 right-0 flex w-[min(360px,88vw)] animate-[drawerIn_200ms_ease-out] flex-col overflow-y-auto bg-white shadow-[0px_24px_56px_0px_rgba(26,5,15,0.25)]">
              <div className="flex items-center justify-between border-b border-[#f3f3f4] px-5 py-4">
                <p className="text-base font-medium text-[#181b25]">Menu</p>
                <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="text-[#717784] hover:text-[#181b25]">
                  <CloseCircle size={24} variant="Linear" />
                </button>
              </div>

              <div className="flex flex-col px-3 py-3">
                <p className="px-2 pb-1 pt-2 text-xs font-medium uppercase tracking-[0.08em] text-[#717784]">Shop</p>
                {NAV.map((n) => {
                  const count = categories.find((c) => c.slug === n.slug)?.count;
                  const active = pathname === `/category/${n.slug}`;
                  return (
                    <Link
                      key={n.slug}
                      href={`/category/${n.slug}`}
                      className={`flex items-center justify-between rounded-xl px-3 py-3 text-base ${
                        active ? "bg-[#fdf1f4] font-medium text-[#750d2e]" : "text-[#181b25] hover:bg-[#f9f9fb]"
                      }`}
                    >
                      <span>{n.label}</span>
                      <span className="flex items-center gap-2 text-sm text-[#717784]">
                        {count !== undefined && count}
                        <ArrowRight2 size={16} variant="Linear" />
                      </span>
                    </Link>
                  );
                })}
              </div>

              <div className="mx-5 h-px bg-[#f3f3f4]" />

              <div className="flex flex-col px-3 py-3">
                <p className="px-2 pb-1 pt-2 text-xs font-medium uppercase tracking-[0.08em] text-[#717784]">Account</p>
                {ACCOUNT.map((a) => {
                  const IconC = a.icon;
                  return (
                    <Link key={a.href} href={a.href} className="flex items-center gap-3 rounded-xl px-3 py-3 text-base text-[#525866] hover:bg-[#f9f9fb] hover:text-[#181b25]">
                      <IconC size={20} variant="Linear" />
                      {a.label}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-auto flex flex-col gap-2 border-t border-[#f3f3f4] p-5 text-sm text-[#717784]">
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <Link href="/our-story" className="hover:text-[#181b25]">Our story</Link>
                  <Link href="/journal" className="hover:text-[#181b25]">Journal</Link>
                  <Link href="/faqs" className="hover:text-[#181b25]">FAQs</Link>
                  <Link href="/contact" className="hover:text-[#181b25]">Contact us</Link>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <Link href="/partner-with-us/become-a-partner" className="hover:text-[#181b25]">Partner with us</Link>
                  <Link href="/partner-with-us/affiliate-program" className="hover:text-[#181b25]">Affiliates</Link>
                  <Link href="/partner-with-us/wholesale" className="hover:text-[#181b25]">Wholesale</Link>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <Link href="/privacy-policy" className="hover:text-[#181b25]">Privacy</Link>
                  <Link href="/returns-exchanges" className="hover:text-[#181b25]">Returns</Link>
                  <Link href="/terms" className="hover:text-[#181b25]">Terms</Link>
                </div>
                <StorePhone className="text-[#181b25]" />
              </div>
            </nav>
          </div>,
          document.body
        )}
    </>
  );
}
