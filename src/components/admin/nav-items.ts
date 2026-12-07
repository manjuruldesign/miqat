import type { Icon } from "iconsax-react";
import { Archive, Chart, Graph, DocumentText, I3Dcube, Home2, MenuBoard, MoneySend, ReceiptText, Receipt21, Setting2, ShieldTick, Profile2User, TrendUp, Truck, Wallet } from "@/lib/iconsax";

export interface NavItem {
  label: string;
  href: string;
  icon: Icon;
  /** Items that don't have a real page yet — rendered as visually matching but explicitly disabled. */
  disabled?: boolean;
  badgeCount?: number;
  /** Expandable section (e.g. Finance). The parent row toggles; children navigate. */
  children?: NavItem[];
  /** Only shown to the owner (admin role). */
  ownerOnly?: boolean;
}

export const FINANCE_NAV: NavItem = {
  label: "Finance",
  href: "/admin/finance",
  icon: Chart,
  ownerOnly: true,
  children: [
    { label: "Financial overview", href: "/admin/finance", icon: Chart },
    { label: "Transactions", href: "/admin/finance/transactions", icon: Receipt21 },
    { label: "Expenses", href: "/admin/finance/expenses", icon: MoneySend },
    { label: "Profit & loss", href: "/admin/finance/profit-loss", icon: TrendUp },
    { label: "Cash flow", href: "/admin/finance/cash-flow", icon: Wallet },
    { label: "COD reconciliation", href: "/admin/finance/cod", icon: Truck },
    { label: "Business intelligence", href: "/admin/finance/intelligence", icon: Graph },
    { label: "Tax & compliance", href: "/admin/finance/tax", icon: ShieldTick },
    { label: "Financial reports", href: "/admin/finance/reports", icon: DocumentText },
  ],
};

export const PRIMARY_NAV: NavItem[] = [
  { label: "Overview", href: "/admin", icon: Home2 },
  { label: "Orders", href: "/admin/orders", icon: ReceiptText },
  { label: "Products", href: "/admin/products", icon: I3Dcube },
  { label: "Inventory", href: "/admin/inventory", icon: Archive },
  { label: "Customers", href: "/admin/customers", icon: Profile2User },
  FINANCE_NAV,
  { label: "Content", href: "/admin/content", icon: MenuBoard },
];

/** Drops owner-only sections for staff. */
export function navForRole(items: NavItem[], isOwner: boolean): NavItem[] {
  return isOwner ? items : items.filter((i) => !i.ownerOnly);
}

export const SECONDARY_NAV: NavItem[] = [
  { label: "Settings", href: "/admin/settings", icon: Setting2 },
];

/** Bottom nav shows a 5-tab subset on mobile; "More" opens the drawer for the rest. */
export const MOBILE_TABS: NavItem[] = [
  { label: "Overview", href: "/admin", icon: Home2 },
  { label: "Orders", href: "/admin/orders", icon: ReceiptText },
  { label: "Products", href: "/admin/products", icon: I3Dcube },
  { label: "Customers", href: "/admin/customers", icon: Profile2User },
];

/** Real counts (pending orders, low-stock variants) merged onto nav items by href. */
export function withNavBadges(
  items: NavItem[],
  navBadges?: { orders: number; inventory: number }
): NavItem[] {
  if (!navBadges) return items;
  return items.map((item) => {
    if (item.href === "/admin/orders" && navBadges.orders > 0) {
      return { ...item, badgeCount: navBadges.orders };
    }
    if (item.href === "/admin/inventory" && navBadges.inventory > 0) {
      return { ...item, badgeCount: navBadges.inventory };
    }
    return item;
  });
}
