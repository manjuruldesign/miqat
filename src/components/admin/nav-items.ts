import type { ComponentType } from "react";
import {
  ArchiveIcon,
  CubeIcon,
  HomeIcon,
  MenuBoardIcon,
  ReceiptIcon,
  SettingsIcon,
  UsersIcon,
} from "@/components/icons";

export interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  /** Items that don't have a real page yet — rendered as visually matching but explicitly disabled. */
  disabled?: boolean;
  badgeCount?: number;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: "Overview", href: "/admin", icon: HomeIcon },
  { label: "Orders", href: "/admin/orders", icon: ReceiptIcon },
  { label: "Products", href: "/admin/products", icon: CubeIcon },
  { label: "Inventory", href: "/admin/inventory", icon: ArchiveIcon },
  { label: "Customers", href: "/admin/customers", icon: UsersIcon, disabled: true },
  { label: "Content", href: "/admin/content", icon: MenuBoardIcon, disabled: true },
];

export const SECONDARY_NAV: NavItem[] = [
  { label: "Settings", href: "/admin/settings", icon: SettingsIcon, disabled: true },
];

/** Bottom nav shows a 5-tab subset on mobile; "More" opens the drawer for the rest. */
export const MOBILE_TABS: NavItem[] = [
  { label: "Overview", href: "/admin", icon: HomeIcon },
  { label: "Orders", href: "/admin/orders", icon: ReceiptIcon },
  { label: "Products", href: "/admin/products", icon: CubeIcon },
  { label: "Customers", href: "/admin/customers", icon: UsersIcon, disabled: true },
];
