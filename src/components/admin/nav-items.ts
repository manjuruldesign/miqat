import type { Icon } from "iconsax-react";
import { Archive, I3Dcube, Home2, MenuBoard, MessageText, ReceiptText, Setting2, Profile2User } from "@/lib/iconsax";

export interface NavItem {
  label: string;
  href: string;
  icon: Icon;
  /** Items that don't have a real page yet — rendered as visually matching but explicitly disabled. */
  disabled?: boolean;
  badgeCount?: number;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: "Overview", href: "/admin", icon: Home2 },
  { label: "Orders", href: "/admin/orders", icon: ReceiptText },
  { label: "Inbox", href: "/admin/inbox", icon: MessageText },
  { label: "Products", href: "/admin/products", icon: I3Dcube },
  { label: "Inventory", href: "/admin/inventory", icon: Archive },
  { label: "Customers", href: "/admin/customers", icon: Profile2User },
  { label: "Content", href: "/admin/content", icon: MenuBoard },
];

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
  navBadges?: { orders: number; inventory: number; inbox?: number }
): NavItem[] {
  if (!navBadges) return items;
  return items.map((item) => {
    if (item.href === "/admin/orders" && navBadges.orders > 0) {
      return { ...item, badgeCount: navBadges.orders };
    }
    if (item.href === "/admin/inbox" && (navBadges.inbox ?? 0) > 0) {
      return { ...item, badgeCount: navBadges.inbox };
    }
    if (item.href === "/admin/inventory" && navBadges.inventory > 0) {
      return { ...item, badgeCount: navBadges.inventory };
    }
    return item;
  });
}
