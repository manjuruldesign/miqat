import Link from "next/link";
import { cn } from "@/lib/cn";

/** "Details | Reviews" tabs shown on a product's admin pages. */
export function ProductTabs({
  productId,
  active,
  pendingReviews,
}: {
  productId: string;
  active: "details" | "reviews";
  pendingReviews: number;
}) {
  const tabs = [
    { key: "details", label: "Details", href: `/admin/products/${productId}` },
    { key: "reviews", label: "Reviews", href: `/admin/products/${productId}/reviews` },
  ] as const;
  return (
    <nav aria-label="Product sections" className="flex gap-[var(--spacing-xs)] border-b border-[var(--color-border-default)]">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={active === t.key ? "page" : undefined}
          className={cn(
            "-mb-px flex items-center gap-2 border-b-2 px-[var(--spacing-lg)] py-[var(--spacing-md)] text-[length:var(--text-sm)] font-medium transition-colors",
            active === t.key
              ? "border-[var(--color-brand-bg)] text-[var(--color-text-primary)]"
              : "border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]"
          )}
        >
          {t.label}
          {t.key === "reviews" && pendingReviews > 0 && (
            <span className="rounded-full bg-[var(--color-warning-50)] px-2 py-0.5 text-[length:var(--text-xs)] text-[var(--color-warning-700)]">
              {pendingReviews} pending
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
