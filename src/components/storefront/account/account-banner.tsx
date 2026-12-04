"use client";

import { Award, Heart, Truck } from "@/lib/iconsax";
import { ACCOUNT_ORDERS, POINTS } from "@/lib/storefront/account";
import { useBag } from "@/components/storefront/bag-store";
import { usePlacedOrders } from "./orders-store";

/**
 * Figma "Promo Banner — Ramadan Edit" (4476:136473): greeting + live chips
 * (membership tier, orders in flight, wishlist count) on every account page.
 */
export function AccountBanner({ fullName }: { fullName: string }) {
  const { wishlist } = useBag();
  const placed = usePlacedOrders();
  const first = fullName.trim().split(/\s+/)[0] || "there";
  const inFlight = [...placed, ...ACCOUNT_ORDERS].filter(
    (o) => o.status !== "delivered" && o.status !== "returned"
  ).length;
  const tier = POINTS.tier === "Member" ? "MIQAT member" : `${POINTS.tier} member`;

  const chip =
    "flex items-center gap-1.5 whitespace-nowrap rounded-full border py-[5px] pl-2.5 pr-3 text-xs font-medium leading-4 tracking-[-0.1px]";

  return (
    <section
      aria-label="Account overview"
      className="relative flex w-full flex-col justify-center overflow-hidden rounded-3xl bg-[linear-gradient(90deg,#210517_0%,#33081c_100%)] px-6 py-8 md:px-12 md:py-10"
    >
      {/* Soft lantern glow standing in for the Ramadan still-life until the photo is supplied */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[760px] bg-[radial-gradient(60%_90%_at_72%_55%,rgba(207,161,51,0.28)_0%,rgba(137,18,46,0.18)_38%,rgba(33,5,23,0)_70%)] md:block"
      />
      <div className="relative flex flex-col gap-2 tracking-[-0.1px]">
        <p className="text-2xl font-medium leading-8 text-white md:text-[30px] md:leading-[38px]">
          Assalamu alaikum, {first}
        </p>
        <p className="text-sm leading-5 text-[#cacfd8] md:text-base md:leading-6">
          Your orders, addresses and MIQAT points, all in one place.
        </p>
        <ul className="flex flex-wrap gap-2 pt-2">
          <li className={`${chip} border-[rgba(207,161,51,0.45)] bg-[rgba(207,161,51,0.16)] text-[#e7c15c]`}>
            <Award size={14} variant="Linear" color="currentColor" />
            {tier}
          </li>
          {inFlight > 0 && (
            <li className={`${chip} border-white/20 bg-white/[0.08] text-white`}>
              <Truck size={14} variant="Linear" color="currentColor" />
              {inFlight} {inFlight === 1 ? "order" : "orders"} on the way
            </li>
          )}
          <li className={`${chip} border-white/20 bg-white/[0.08] text-white`}>
            <Heart size={14} variant="Linear" color="currentColor" />
            {wishlist.length} saved in wishlist
          </li>
        </ul>
      </div>
    </section>
  );
}
