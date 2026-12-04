"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowCircleLeft, Award, Bag, Headphone, Heart, Location, Lock, Star1, User } from "@/lib/iconsax";
import type { Icon } from "iconsax-react";
import { createClient } from "@/lib/supabase/client";
import { formatNumber, initialsOf, PENDING_ORDER_COUNT, POINTS, WISHLIST_COUNT } from "@/lib/storefront/account";
import { usePoints } from "./points-store";

type Item = { href: string; label: string; icon: Icon; badge?: "brand" | "soft"; badgeValue?: string };

export function AccountSidebar({ fullName }: { fullName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { balance } = usePoints();

  const items: Item[] = [
    { href: "/account", label: "My account", icon: User },
    { href: "/account/orders", label: "My orders", icon: Bag, badge: "brand", badgeValue: String(PENDING_ORDER_COUNT) },
    { href: "/account/addresses", label: "Addresses", icon: Location },
    { href: "/account/points", label: "MIQAT points", icon: Award, badge: "soft", badgeValue: formatNumber(balance) },
    { href: "/account/wishlist", label: "Wishlist", icon: Heart, badge: "brand", badgeValue: String(WISHLIST_COUNT) },
    { href: "/account/settings", label: "Settings", icon: Lock },
    { href: "/account/help", label: "Help & support", icon: Headphone },
  ];

  async function logOut() {
    try {
      await createClient().auth.signOut();
    } catch {
      /* not signed in */
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex w-full flex-col gap-5 lg:w-[272px] lg:shrink-0">
      <div className="flex items-center gap-3 rounded-2xl bg-[#fdf1f4] p-4">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#89122e] text-sm font-medium text-white">
          {initialsOf(fullName)}
        </div>
        <div className="flex min-w-0 flex-col gap-0.5 tracking-[-0.1px]">
          <p className="truncate text-base font-medium leading-6 text-[#181b25]">{fullName}</p>
          <div className="flex items-center gap-1 text-[#750d2e]">
            <Star1 size={12} variant="Linear" />
            <p className="text-xs font-medium leading-4">
              {POINTS.tier} · {formatNumber(balance)} points
            </p>
          </div>
        </div>
      </div>

      <nav aria-label="Account" className="-mx-1 flex gap-1 overflow-x-auto px-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {items.map((item) => {
          const active = item.href === "/account" ? pathname === "/account" : pathname.startsWith(item.href);
          const IconC = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium leading-5 tracking-[-0.1px] transition-colors lg:w-full ${
                active ? "bg-[#f5f7fa] text-[#181b25]" : "text-[#525866] hover:bg-[#f9f9fb] hover:text-[#181b25]"
              }`}
            >
              {active && <span aria-hidden className="absolute left-0 top-3 hidden h-5 w-[3px] rounded-[2px] bg-[#89122e] lg:block" />}
              <IconC size={20} variant="Linear" className="shrink-0" />
              <span className="whitespace-nowrap lg:flex-1">{item.label}</span>
              {item.badge && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium leading-4 ${
                    item.badge === "brand" ? "bg-[#89122e] text-white" : "bg-[#f9d4cc] text-[#750d2e]"
                  }`}
                >
                  {item.badgeValue}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={logOut}
        className="hidden items-center gap-3 border-t border-[#f2f5f8] px-3.5 pt-4 text-sm font-medium leading-5 tracking-[-0.1px] text-[#710610] transition-opacity hover:opacity-80 lg:flex"
      >
        <ArrowCircleLeft size={20} variant="Linear" />
        Log out
      </button>
    </aside>
  );
}
