import { cn } from "@/lib/cn";
import { ArrowUp } from "@/lib/iconsax";
import type { Icon } from "iconsax-react";
import { Skeleton } from "@/components/admin/dashboard/skeleton";

export interface KpiCardProps {
  label: string;
  icon: Icon;
  state: "loading" | "error" | "success";
  value?: string;
  deltaPct?: number | null;
  deltaLabel?: string;
  /** For costs and liabilities a fall is good news, so the delta pill flips colour. */
  goodWhenDown?: boolean;
}

export function KpiCard({ label, icon: Icon, state, value, deltaPct, deltaLabel, goodWhenDown }: KpiCardProps) {
  return (
    <div className="flex min-h-[148px] flex-1 flex-col justify-between gap-[var(--spacing-2xl)] self-stretch rounded-[var(--radius-3xl)] bg-[var(--color-bg-primary)] p-[var(--spacing-2xl)]">
      <div className="flex items-start justify-between gap-[var(--spacing-md)]">
        <span className="text-[length:var(--text-sm)] font-medium leading-[var(--leading-sm)] text-[var(--color-text-secondary)]">{label}</span>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-neutral-200)] bg-[var(--color-bg-primary)] text-[var(--color-brand-500)] shadow-[0px_1px_2px_rgba(16,24,40,0.06)]">
          <Icon size={20} color="currentColor" variant="Bold" />
        </span>
      </div>

      <div className="flex items-end justify-between gap-[var(--spacing-md)]">
        {state === "loading" ? (
          <Skeleton className="h-9 w-28" />
        ) : state === "error" ? (
          <span className="text-[length:var(--text-display-xs)] leading-[var(--leading-display-xs)] text-[var(--color-text-disabled)]">—</span>
        ) : (
          <span className="text-[length:var(--text-display-xs)] leading-[var(--leading-display-xs)] tabular-nums text-[var(--color-text-primary)]">{value}</span>
        )}
        <div className="flex shrink-0 flex-col items-end gap-[var(--spacing-xxs)]">
          {state === "loading" ? (
            <Skeleton className="h-4 w-16 rounded-full" />
          ) : state === "error" ? (
            <span className="text-[length:var(--text-xs)] text-[var(--color-error-600)]">Couldn&apos;t load</span>
          ) : (
            <>
              {deltaPct === null || deltaPct === undefined ? null : (
                <span
                  className={cn(
                    "inline-flex w-fit items-center gap-1 rounded-[var(--radius-full)] px-[var(--spacing-sm)] py-[1px] text-[length:var(--text-xs)] font-medium leading-[var(--leading-xs)]",
                    deltaPct >= 0 !== Boolean(goodWhenDown)
                      ? "bg-[var(--color-success-100)] text-[var(--color-success-900)]"
                      : "bg-[var(--color-status-error-bg-subtle)] text-[var(--color-status-error-text)]"
                  )}
                >
                  <ArrowUp size={12} color="currentColor" className={cn(deltaPct < 0 && "rotate-180")} />
                  {deltaPct >= 0 ? "+" : ""}
                  {deltaPct.toFixed(1)}%
                </span>
              )}
              {deltaLabel ? <span className="text-right text-[length:var(--text-xs)] leading-[var(--leading-xs)] text-[var(--color-text-tertiary)]">{deltaLabel}</span> : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
