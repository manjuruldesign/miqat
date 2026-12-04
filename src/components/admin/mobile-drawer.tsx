"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { MiqatLogo } from "@/components/icons";
import { Add, Logout } from "iconsax-react";
import { PRIMARY_NAV, SECONDARY_NAV, withNavBadges, type NavItem } from "@/components/admin/nav-items";
import type { NavBadgeCounts } from "@/components/admin/admin-shell";

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Row({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate: () => void }) {
  const Icon = item.icon;
  if (item.disabled) {
    return (
      <span
        className="flex items-center gap-[var(--spacing-lg)] rounded-[var(--radius-lg)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[length:var(--text-md)] text-[var(--color-text-disabled)]"
        title="Coming soon"
      >
        <Icon variant="Bulk" size={20} color="currentColor" className="shrink-0" />
        {item.label}
      </span>
    );
  }
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-[var(--spacing-lg)] rounded-[var(--radius-lg)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[length:var(--text-md)]",
        active
          ? "bg-[var(--color-brand-50)] font-medium text-[var(--color-brand-text)]"
          : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)]"
      )}
    >
      <Icon variant="Bulk" size={20} color="currentColor" className="shrink-0" />
      {item.label}
      {item.badgeCount ? (
        <span className="ml-auto rounded-[var(--radius-full)] bg-[var(--color-bg-tertiary)] px-[6px] py-[var(--spacing-xxs)] text-[length:var(--text-xs)] font-medium leading-[var(--leading-xs)] text-[var(--color-text-secondary)]">
          {item.badgeCount}
        </span>
      ) : null}
    </Link>
  );
}

export function MobileDrawer({
  open,
  onClose,
  onLogoutClick,
  navBadges,
}: {
  open: boolean;
  onClose: () => void;
  onLogoutClick: () => void;
  navBadges?: NavBadgeCounts;
}) {
  const pathname = usePathname();
  const primaryNav = withNavBadges(PRIMARY_NAV, navBadges);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <div className="absolute inset-0 bg-[var(--color-neutral-950)]/40" onClick={onClose} />
      <div className="relative flex h-full w-72 max-w-[80vw] flex-col bg-[var(--color-bg-primary)] px-[var(--spacing-xl)] py-[var(--spacing-2xl)] shadow-[var(--shadow-2xl)]">
        <div className="flex items-center justify-between pb-[var(--spacing-3xl)]">
          <Link href="/admin" onClick={onClose} className="flex items-center gap-[var(--spacing-md)]">
            <MiqatLogo className="h-7 w-auto text-[var(--color-brand-text)]" />
            <span className="text-[length:var(--text-md)] font-medium text-[var(--color-text-primary)]">Admin</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-[var(--radius-full)] text-[var(--color-icon-secondary)] hover:bg-[var(--color-bg-secondary)]"
            aria-label="Close navigation menu"
          >
            <Add size={16} variant="Linear" className="rotate-45" />
          </button>
        </div>
        <nav className="flex flex-1 flex-col gap-[var(--spacing-xs)]">
          {primaryNav.map((item) => (
            <Row key={item.href} item={item} active={isActive(pathname, item.href)} onNavigate={onClose} />
          ))}
        </nav>
        <div className="flex flex-col gap-[var(--spacing-xs)] border-t border-[var(--color-border-subtle)] pt-[var(--spacing-xl)]">
          {SECONDARY_NAV.map((item) => (
            <Row key={item.href} item={item} active={isActive(pathname, item.href)} onNavigate={onClose} />
          ))}
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogoutClick();
            }}
            className="flex items-center gap-[var(--spacing-lg)] rounded-[var(--radius-lg)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-left text-[length:var(--text-md)] text-[var(--color-text-secondary)] hover:bg-[var(--color-error-50,#fef3f1)] hover:text-[var(--color-error-600)]"
          >
            <Logout variant="Bulk" size={20} color="currentColor" className="shrink-0" />
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}
