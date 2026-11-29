"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  SearchIcon,
  ChevronUpDownIcon,
  SettingsIcon,
  LogoutIcon,
  ReceiptIcon,
  CubeIcon,
  MenuIcon,
} from "@/components/icons";
import type { NotificationItem, SearchResultItem } from "@/lib/dashboard/format";

export interface AdminUser {
  email: string;
  fullName: string;
  role: string;
}

function useOutsideClick(ref: React.RefObject<HTMLElement | null>, onOutside: () => void) {
  React.useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [ref, onOutside]);
}

function GlobalSearch() {
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [results, setResults] = React.useState<SearchResultItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  useOutsideClick(wrapperRef, () => setOpen(false));

  const trimmedQuery = query.trim();

  React.useEffect(() => {
    if (trimmedQuery.length < 2) return;
    let cancelled = false;
    const timeout = setTimeout(() => {
      setLoading(true);
      fetch(`/admin/api/search?q=${encodeURIComponent(trimmedQuery)}`)
        .then((r) => r.json())
        .then((data) => {
          if (!cancelled) setResults(data.results ?? []);
        })
        .catch(() => {
          if (!cancelled) setResults([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [trimmedQuery]);

  const showResults = trimmedQuery.length >= 2;
  const visibleResults = showResults ? results : [];

  return (
    <div ref={wrapperRef} className="relative hidden w-full max-w-[320px] sm:block">
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--color-icon-secondary)]" />
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search orders, products…"
        className="h-10 w-full rounded-[var(--radius-full)] border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] pl-9 pr-[var(--spacing-xl)] text-[length:var(--text-sm)] leading-[var(--leading-sm)] text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-tertiary)] focus:border-[var(--color-brand-border)] focus:bg-[var(--color-bg-primary)] focus:ring-2 focus:ring-[var(--color-focus-ring)]"
      />
      {open && showResults ? (
        <div className="absolute left-0 right-0 top-full z-40 mt-[var(--spacing-xs)] max-h-80 overflow-y-auto rounded-[var(--radius-xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-[var(--spacing-xs)] shadow-[var(--shadow-lg)]">
          {loading ? (
            <p className="px-[var(--spacing-lg)] py-[var(--spacing-lg)] text-[length:var(--text-sm)] text-[var(--color-text-tertiary)]">
              Searching…
            </p>
          ) : visibleResults.length === 0 ? (
            <p className="px-[var(--spacing-lg)] py-[var(--spacing-lg)] text-[length:var(--text-sm)] text-[var(--color-text-tertiary)]">
              No matches in Products or Orders.
            </p>
          ) : (
            visibleResults.map((r) => (
              <Link
                key={`${r.kind}-${r.id}`}
                href={r.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-[var(--spacing-md)] rounded-[var(--radius-md)] px-[var(--spacing-lg)] py-[var(--spacing-md)] text-[length:var(--text-sm)] hover:bg-[var(--color-bg-secondary)]"
              >
                {r.kind === "product" ? (
                  <CubeIcon className="size-4 shrink-0 text-[var(--color-icon-secondary)]" />
                ) : (
                  <ReceiptIcon className="size-4 shrink-0 text-[var(--color-icon-secondary)]" />
                )}
                <span className="flex-1 truncate text-[var(--color-text-primary)]">{r.label}</span>
                <span className="shrink-0 truncate text-[var(--color-text-tertiary)]">{r.sublabel}</span>
              </Link>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

function NotificationsPopover() {
  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState<NotificationItem[] | null>(null);
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  useOutsideClick(wrapperRef, () => setOpen(false));

  React.useEffect(() => {
    if (!open || items !== null) return;
    fetch("/admin/api/notifications")
      .then((r) => r.json())
      .then((data) => setItems(data.notifications ?? []))
      .catch(() => setItems([]));
  }, [open, items]);

  const count = items?.length ?? 0;

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative flex size-10 items-center justify-center rounded-[var(--radius-full)] text-[var(--color-icon-secondary)] hover:bg-[var(--color-bg-secondary)]"
        aria-label="Notifications"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 2.5c-2.3 0-4.167 1.866-4.167 4.167v2.166c0 .417-.166.959-.375 1.3l-.766 1.259c-.475.784-.15 1.655.709 1.942 2.858.95 6.166.95 9.024 0 .8-.267 1.15-1.217.709-1.942l-.766-1.259a2.767 2.767 0 0 1-.375-1.3V6.667c0-2.292-1.875-4.167-4.167-4.167ZM11.45 17.092A1.73 1.73 0 0 1 10 17.917a1.73 1.73 0 0 1-1.45-.825"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {count > 0 ? (
          <span className="absolute right-1.5 top-1.5 size-2 rounded-[var(--radius-full)] bg-[var(--color-error-500)]" />
        ) : null}
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-40 mt-[var(--spacing-xs)] w-80 max-w-[90vw] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] shadow-[var(--shadow-lg)]">
          <div className="border-b border-[var(--color-border-subtle)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)]">
            Notifications
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items === null ? (
              <p className="px-[var(--spacing-xl)] py-[var(--spacing-2xl)] text-center text-[length:var(--text-sm)] text-[var(--color-text-tertiary)]">
                Loading…
              </p>
            ) : items.length === 0 ? (
              <p className="px-[var(--spacing-xl)] py-[var(--spacing-2xl)] text-center text-[length:var(--text-sm)] text-[var(--color-text-tertiary)]">
                You&apos;re all caught up.
              </p>
            ) : (
              items.map((n) => (
                <Link
                  key={n.id}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="block border-b border-[var(--color-border-subtle)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] last:border-b-0 hover:bg-[var(--color-bg-secondary)]"
                >
                  <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)]">{n.title}</p>
                  <p className="mt-0.5 text-[length:var(--text-xs)] leading-[var(--leading-xs)] text-[var(--color-text-secondary)]">
                    {n.description}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ProfileMenu({ user, onLogoutClick }: { user: AdminUser; onLogoutClick: () => void }) {
  const [open, setOpen] = React.useState(false);
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  useOutsideClick(wrapperRef, () => setOpen(false));
  const initials = user.fullName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-[var(--spacing-md)] rounded-[var(--radius-full)] py-1 pl-1 pr-[var(--spacing-md)] hover:bg-[var(--color-bg-secondary)]"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-brand-bg)] text-[length:var(--text-xs)] font-medium text-[var(--color-brand-on-brand)]">
          {initials || "A"}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-[length:var(--text-sm)] font-medium leading-[var(--leading-sm)] text-[var(--color-text-primary)]">
            {user.fullName}
          </span>
        </span>
        <ChevronUpDownIcon className="hidden size-4 text-[var(--color-icon-secondary)] sm:block" />
      </button>
      {open ? (
        <div className="absolute right-0 top-full z-40 mt-[var(--spacing-xs)] w-56 overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] py-[var(--spacing-xs)] shadow-[var(--shadow-lg)]">
          <div className="border-b border-[var(--color-border-subtle)] px-[var(--spacing-xl)] py-[var(--spacing-lg)]">
            <p className="truncate text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)]">{user.fullName}</p>
            <p className="truncate text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{user.email}</p>
          </div>
          <span
            className="flex cursor-not-allowed items-center gap-[var(--spacing-md)] px-[var(--spacing-xl)] py-[var(--spacing-md)] text-[length:var(--text-sm)] text-[var(--color-text-disabled)]"
            title="Coming soon"
          >
            <SettingsIcon className="size-4" />
            Settings
          </span>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogoutClick();
            }}
            className="flex w-full items-center gap-[var(--spacing-md)] px-[var(--spacing-xl)] py-[var(--spacing-md)] text-left text-[length:var(--text-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-error-50,#fef3f1)] hover:text-[var(--color-error-600)]"
          >
            <LogoutIcon className="size-4" />
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function TopBar({
  user,
  onLogoutClick,
  onMenuClick,
}: {
  user: AdminUser;
  onLogoutClick: () => void;
  onMenuClick: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-[var(--spacing-lg)] border-b border-[var(--color-border-default)] bg-[var(--color-bg-primary)]/95 px-[var(--spacing-xl)] py-[var(--spacing-lg)] backdrop-blur">
      <button
        type="button"
        onClick={onMenuClick}
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-full)] text-[var(--color-icon-secondary)] hover:bg-[var(--color-bg-secondary)] lg:hidden"
        )}
        aria-label="Open navigation menu"
      >
        <MenuIcon className="size-5" />
      </button>
      <GlobalSearch />
      <div className="ml-auto flex items-center gap-[var(--spacing-md)]">
        <NotificationsPopover />
        <ProfileMenu user={user} onLogoutClick={onLogoutClick} />
      </div>
    </header>
  );
}
