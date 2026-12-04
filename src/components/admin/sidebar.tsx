"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { MiqatLogo } from "@/components/icons";
import { Logout } from "@/lib/iconsax";
import { PRIMARY_NAV, SECONDARY_NAV, withNavBadges, type NavItem } from "@/components/admin/nav-items";
import type { NavBadgeCounts } from "@/components/admin/admin-shell";

function NavRow({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;

  if (item.disabled) {
    return (
      <span
        className="flex cursor-not-allowed items-center gap-[var(--spacing-lg)] rounded-[var(--radius-lg)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[length:var(--text-md)] leading-[var(--leading-md)] text-[var(--color-text-disabled)]"
        title="Coming soon"
        aria-disabled="true"
      >
        <Icon variant="Bulk" size={20} color="currentColor" className="shrink-0" />
        {item.label}
      </span>
    );
  }

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-[var(--spacing-lg)] rounded-[var(--radius-lg)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[length:var(--text-md)] leading-[var(--leading-md)] transition-colors",
        active
          ? "bg-[var(--color-brand-50)] font-medium text-[var(--color-brand-text)]"
          : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]"
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon
        variant="Bulk"
        size={20}
        color="currentColor"
        className={cn("shrink-0", active ? "text-[var(--color-brand-text)]" : "")}
      />
      {item.label}
      {item.badgeCount ? (
        <span className="ml-auto rounded-[var(--radius-full)] bg-[var(--color-bg-tertiary)] px-[6px] py-[var(--spacing-xxs)] text-[length:var(--text-xs)] font-medium leading-[var(--leading-xs)] text-[var(--color-text-secondary)]">
          {item.badgeCount}
        </span>
      ) : null}
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar({
  onLogoutClick,
  navBadges,
}: {
  onLogoutClick: () => void;
  navBadges?: NavBadgeCounts;
}) {
  const pathname = usePathname();
  const primaryNav = withNavBadges(PRIMARY_NAV, navBadges);

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-[var(--spacing-xl)] py-[var(--spacing-2xl)] lg:flex">
      <Link href="/admin" className="flex items-center gap-[var(--spacing-md)] px-[var(--spacing-lg)] pb-[var(--spacing-3xl)]">
        <MiqatLogo className="h-7 w-auto text-[var(--color-brand-text)]" />
        <span className="text-[length:var(--text-md)] font-medium text-[var(--color-text-primary)]">Admin</span>
      </Link>

      <nav className="flex flex-1 flex-col gap-[var(--spacing-xs)]">
        {primaryNav.map((item) => (
          <NavRow key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
      </nav>

      <div className="flex flex-col gap-[var(--spacing-xs)] border-t border-[var(--color-border-subtle)] pt-[var(--spacing-xl)]">
        {SECONDARY_NAV.map((item) => (
          <NavRow key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
        <button
          type="button"
          onClick={onLogoutClick}
          className="flex items-center gap-[var(--spacing-lg)] rounded-[var(--radius-lg)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-left text-[length:var(--text-md)] leading-[var(--leading-md)] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-error-50,#fef3f1)] hover:text-[var(--color-error-600)]"
        >
          <Logout variant="Bulk" size={20} color="currentColor" className="shrink-0" />
          Log out
        </button>
      </div>
    </aside>
  );
}
