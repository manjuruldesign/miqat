import type { ShopProduct } from "@/lib/storefront/shop-catalog";

/**
 * Strap types. There is no strap field on products yet, so a watch belongs to a strap when its
 * name or a variant label says so (for example "Brown leather" or "Stainless bracelet").
 * Used by the homepage "strap" section and the `?strap=` filter on the listing pages.
 */
export const STRAP_TYPES = [
  { key: "leather", label: "Leather", match: /leather|চামড়া/i },
  { key: "stainless", label: "Stainless steel", match: /stainless|bracelet|chain|mesh|metal strap|স্টিল/i },
] as const;

export type StrapKey = (typeof STRAP_TYPES)[number]["key"];

export function hasStrap(p: Pick<ShopProduct, "name" | "variantLabels">, key: string): boolean {
  const strap = STRAP_TYPES.find((s) => s.key === key);
  return !!strap && strap.match.test(`${p.name} ${p.variantLabels.join(" ")}`);
}

/** Link to the watches page filtered to one strap type. */
export const strapHref = (key: string) => `/category/watches?strap=${key}`;
