"use client";

import { createContext, useContext } from "react";
import { DEFAULT_STORE_CONFIG, type StoreConfig } from "@/lib/settings/types";

const StoreConfigContext = createContext<StoreConfig>(DEFAULT_STORE_CONFIG);

/** Makes Admin → Settings values (contact, delivery, payments, points) available to client components. */
export function StoreConfigProvider({ value, children }: { value: StoreConfig; children: React.ReactNode }) {
  return <StoreConfigContext.Provider value={value}>{children}</StoreConfigContext.Provider>;
}

export const useStoreConfig = () => useContext(StoreConfigContext);

const ZONE_LABEL_BN: Record<string, string> = { inside: "ঢাকার ভেতরে", outside: "ঢাকার বাইরে" };

/** Delivery + points helpers driven by Admin → Settings. Mirrors the order function's maths. */
export function useDeliveryRules() {
  const { delivery, loyalty, payments } = useContext(StoreConfigContext);
  const zones = delivery.zones.filter((z) => z.active);
  // Zone names stay English in Admin (and on order notes); shoppers see them in Bangla.
  const list = (zones.length ? zones : DEFAULT_STORE_CONFIG.delivery.zones).map((z) => ({ ...z, label: ZONE_LABEL_BN[z.key] ?? z.label }));
  const zoneFor = (key: string) => list.find((z) => z.key === key) ?? list[0];
  const freeMin = delivery.free_delivery_min;
  const freeZones = list.filter((z) => z.free_eligible);
  return {
    zones: list,
    zoneFor,
    /** Usable zone key: the requested one if it's active, else the first active zone. */
    validZone: (key: string) => zoneFor(key).key,
    freeMin,
    /** e.g. "Inside Dhaka" — where free delivery applies. */
    freeLabel: freeZones.map((z) => z.label).join(" বা "),
    hasFreeDelivery: freeMin > 0 && freeZones.length > 0,
    fee: (key: string, subtotal: number) => {
      const z = zoneFor(key);
      return z.free_eligible && freeMin > 0 && subtotal >= freeMin ? 0 : z.fee;
    },
    eta: (key: string) => {
      const z = zoneFor(key);
      return `${z.eta_min}–${z.eta_max}`;
    },
    pointsEarned: (total: number) => Math.floor((total / 100) * loyalty.points_per_100),
    maxPointsShare: loyalty.max_points_share,
    maxVoucher: loyalty.max_voucher,
    payments,
  };
}

/** Store phone as a tel: link, from Settings → Business profile. */
export function StorePhone({ className, prefix = "" }: { className?: string; prefix?: string }) {
  const { business } = useContext(StoreConfigContext);
  return (
    <a href={`tel:${business.phone.replace(/[^\d+]/g, "")}`} className={className}>
      {prefix}
      {business.phone}
    </a>
  );
}
