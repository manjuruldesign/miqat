"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/admin/finance/tax", label: "Overview" },
  { href: "/admin/finance/tax/income", label: "Income tax" },
  { href: "/admin/finance/tax/vat", label: "VAT" },
  { href: "/admin/finance/tax/calendar", label: "Calendar" },
  { href: "/admin/finance/tax/documents", label: "Documents" },
  { href: "/admin/finance/tax/reports", label: "Reports" },
  { href: "/admin/finance/tax/profile", label: "Tax profile" },
  { href: "/admin/finance/tax/rules", label: "Tax rules" },
];

/** Section tabs for Tax & compliance, styled like the product category tabs. */
export function TaxTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Tax and compliance" className="-mx-1 flex gap-[var(--spacing-xs)] overflow-x-auto px-1 pb-1">
      {TABS.map((t) => {
        const active = t.href === "/admin/finance/tax" ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-[var(--radius-full)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[length:var(--text-sm)] font-medium leading-[var(--leading-sm)] tracking-[-0.1px] transition-colors",
              active
                ? "bg-[var(--color-brand-50)] text-[var(--color-brand-text)]"
                : "bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)]"
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
