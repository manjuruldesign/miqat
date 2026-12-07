"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { ArrowDown2 } from "@/lib/iconsax";
import type { NavItem } from "@/components/admin/nav-items";

/**
 * Admin nav item — Figma 4071:14402.
 * States: default (secondary text), hover (tertiary fill, primary text), active (brand-50 fill, brand text, brand count pill).
 * 16px × 12px padding, 8px gap, full radius, 14/20 medium.
 */
const ROW =
  "group flex w-full items-center gap-[var(--spacing-md)] rounded-[var(--radius-full)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-left text-[length:var(--text-sm)] font-medium leading-[var(--leading-sm)] tracking-[-0.1px] transition-colors";
const ROW_DEFAULT =
  "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)]";
const ROW_ACTIVE = "bg-[var(--color-brand-50)] text-[var(--color-brand-text)]";

function CountPill({ count, active }: { count: number; active: boolean }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[var(--radius-full)] px-[6px] py-[var(--spacing-xxs)] text-[length:var(--text-xs)] font-medium leading-[var(--leading-xs)] tracking-[-0.1px] whitespace-nowrap",
        active
          ? "bg-[var(--color-brand-bg)] text-[var(--color-brand-on-brand)]"
          : "bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)]"
      )}
    >
      {count}
    </span>
  );
}

export function AdminNavLink({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  if (item.disabled) {
    return (
      <span className={cn(ROW, "cursor-not-allowed text-[var(--color-text-disabled)]")} aria-disabled="true" title="Coming soon">
        <Icon variant="Bulk" size={20} color="currentColor" className="shrink-0" />
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
      </span>
    );
  }

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(ROW, active ? ROW_ACTIVE : ROW_DEFAULT)}
    >
      <Icon variant="Bulk" size={20} color="currentColor" className="shrink-0" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badgeCount ? <CountPill count={item.badgeCount} active={active} /> : null}
    </Link>
  );
}

export function AdminNavButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: NavItem["icon"];
  label: string;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className={cn(ROW, ROW_DEFAULT)}>
      <Icon variant="Bulk" size={20} color="currentColor" className="shrink-0" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </button>
  );
}

export function isNavActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Sub-item inside an expandable section: same row and icon size, slightly tighter vertical padding. */
function AdminNavSubLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate?: () => void }) {
  const Icon = item.icon;
  if (item.disabled) {
    return (
      <span
        className={cn(ROW, "cursor-not-allowed py-[10px] text-[var(--color-text-disabled)]")}
        aria-disabled="true"
        title="Coming in a later phase"
      >
        <Icon variant="Bulk" size={20} color="currentColor" className="shrink-0" />
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <span className="shrink-0 text-[length:var(--text-xs)] leading-[var(--leading-xs)] font-normal">Soon</span>
      </span>
    );
  }
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(ROW, "py-[10px]", active ? ROW_ACTIVE : ROW_DEFAULT)}
    >
      <Icon variant="Bulk" size={20} color="currentColor" className="shrink-0" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
    </Link>
  );
}

/** Expandable section (Finance). Opens automatically while you're inside it. */
export function AdminNavGroup({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const inside = pathname === item.href || pathname.startsWith(`${item.href}/`);
  const [open, setOpen] = React.useState(inside);
  const [wasInside, setWasInside] = React.useState(inside);
  if (inside !== wasInside) {
    setWasInside(inside);
    if (inside) setOpen(true);
  }
  const Icon = item.icon;
  const children = item.children ?? [];
  // The most specific child wins, so "Financial overview" isn't active on every finance page.
  const activeHref = children
    .filter((c) => !c.disabled && (pathname === c.href || pathname.startsWith(`${c.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const id = `nav-group-${item.href.replace(/\W+/g, "-")}`;

  return (
    <div className="flex flex-col gap-[var(--spacing-xs)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
        className={cn(ROW, inside && !open ? ROW_ACTIVE : ROW_DEFAULT, inside && open && "text-[var(--color-text-primary)]")}
      >
        <Icon variant="Bulk" size={20} color="currentColor" className="shrink-0" />
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <ArrowDown2 size={16} color="currentColor" className={cn("shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div id={id} className="flex flex-col gap-[var(--spacing-xxs)]">
          {children.map((c) => (
            <AdminNavSubLink key={c.href} item={c} active={c.href === activeHref} onNavigate={onNavigate} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
