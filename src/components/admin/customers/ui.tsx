import Link from "next/link";
import type { Icon } from "iconsax-react";
import { cn } from "@/lib/cn";
import { SEGMENT_LABEL, type Segment } from "@/lib/customers/types";

export const CARD = "rounded-[var(--radius-3xl)] bg-[var(--color-bg-primary)]";
export const H1 =
  "text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]";

export const bdt = (n: number) => `৳${Math.round(n).toLocaleString("en-IN")}`;
export const shortDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });

export type CustomersTab = "overview" | "list" | "segments" | "duplicates" | "archived";

/** Page title, subtitle, actions and the Overview · Customers · Segments · Duplicates · Archived tabs. */
export function CustomersHeader({
  title,
  subtitle,
  actions,
  active,
  counts,
}: {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  active: CustomersTab;
  counts: { customers: number; duplicates: number; archived: number };
}) {
  const tabs: { key: CustomersTab; label: string; href: string; count?: number }[] = [
    { key: "overview", label: "Overview", href: "/admin/customers" },
    { key: "list", label: "Customers", href: "/admin/customers/list", count: counts.customers },
    { key: "segments", label: "Segments", href: "/admin/customers/segments" },
    { key: "duplicates", label: "Duplicates", href: "/admin/customers/duplicates", count: counts.duplicates },
    { key: "archived", label: "Archived", href: "/admin/customers/archived", count: counts.archived },
  ];
  return (
    <div className="flex flex-col gap-[var(--spacing-xl)]">
      <div className="flex flex-wrap items-start justify-between gap-[var(--spacing-lg)]">
        <div>
          <h1 className={H1}>{title}</h1>
          <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">{subtitle}</p>
        </div>
        {actions && <div className="flex flex-wrap gap-[var(--spacing-md)]">{actions}</div>}
      </div>
      <nav aria-label="Customers sections" className={cn(CARD, "flex gap-1 overflow-x-auto px-[var(--spacing-xl)]")}>
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            aria-current={active === t.key ? "page" : undefined}
            className={cn(
              "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-[var(--spacing-lg)] py-[var(--spacing-lg)] text-[length:var(--text-sm)] font-medium transition-colors",
              active === t.key
                ? "border-[var(--color-brand-bg)] text-[var(--color-brand-text)]"
                : "border-transparent text-[var(--color-text-primary)] hover:text-[var(--color-brand-text)]"
            )}
          >
            {t.label}
            {t.count !== undefined && t.count > 0 && (
              <span className="rounded-full bg-[var(--color-neutral-100)] px-1.5 text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">
                {t.count}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function StatCard({
  icon: IconComp,
  label,
  value,
  caption,
  href,
  hrefLabel,
  dot,
}: {
  icon?: Icon;
  label: string;
  value: React.ReactNode;
  caption?: string;
  href?: string;
  hrefLabel?: string;
  dot?: boolean;
}) {
  return (
    <div className={cn(CARD, "flex min-h-[124px] flex-col justify-between gap-[var(--spacing-md)] p-[var(--spacing-xl)]")}>
      <div className="flex items-start justify-between gap-2">
        {IconComp ? (
          <span className="flex size-8 items-center justify-center rounded-full border border-[var(--color-neutral-200)] text-[var(--color-brand-500)]">
            <IconComp size={16} color="currentColor" variant="Bold" />
          </span>
        ) : (
          <span className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">{label}</span>
        )}
        {caption && <span className="text-right text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{caption}</span>}
        {dot && <span className="mt-1 size-2 rounded-full bg-[var(--color-warning-500)]" aria-hidden />}
      </div>
      <div className="flex flex-col gap-0.5">
        {IconComp && <span className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">{label}</span>}
        <span className="text-[length:var(--text-display-xs)] leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
          {value}
        </span>
        {href && hrefLabel && (
          <Link href={href} className="mt-1 text-[length:var(--text-xs)] font-medium text-[var(--color-warning-700)] hover:underline">
            {hrefLabel}
          </Link>
        )}
      </div>
    </div>
  );
}

const SEGMENT_STYLE: Record<Segment, string> = {
  vip: "bg-[var(--color-brand-50)] text-[var(--color-brand-600)]",
  inactive: "bg-[var(--color-warning-100)] text-[var(--color-warning-800)]",
  returning: "bg-[var(--color-success-100)] text-[var(--color-success-900)]",
  new: "border border-[var(--color-border-default)] text-[var(--color-text-primary)]",
  one_order: "border border-[var(--color-border-default)] text-[var(--color-text-secondary)]",
  no_orders: "bg-[var(--color-neutral-100)] text-[var(--color-neutral-700)]",
};

export function SegmentBadge({ segment }: { segment: Segment }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full px-[var(--spacing-md)] py-[var(--spacing-xxs)] text-[length:var(--text-xs)] font-medium whitespace-nowrap",
        SEGMENT_STYLE[segment]
      )}
    >
      {SEGMENT_LABEL[segment]}
    </span>
  );
}

export function Initials({ name, size = 36 }: { name: string; size?: number }) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <span
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[length:var(--text-xs)] font-medium text-[var(--color-brand-600)]"
      aria-hidden
    >
      {letters || "?"}
    </span>
  );
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn(CARD, "flex flex-col gap-[var(--spacing-lg)] p-[var(--spacing-xl)]", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[length:var(--text-md)] font-medium text-[var(--color-text-primary)]">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export const smallBtn =
  "inline-flex h-14 items-center justify-center rounded-full border border-[var(--color-border-default)] px-5 text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-secondary)]";
