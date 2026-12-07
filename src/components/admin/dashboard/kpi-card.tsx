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
    <div className="flex flex-1 items-start justify-between gap-[var(--spacing-lg)] self-stretch rounded-[var(--radius-3xl)] bg-[var(--color-bg-primary)] p-[var(--spacing-2xl)]">
      <div className="flex h-full flex-col items-start justify-between gap-[var(--spacing-md)]">
        <span className="flex size-8 items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-neutral-200)] bg-[var(--color-bg-primary)] text-[var(--color-icon-primary)] drop-shadow-[0px_1px_1px_rgba(16,24,40,0.05)]">
          <Icon size={16} color="currentColor" variant="Bold" />
        </span>

        <div className="flex flex-col items-start gap-[var(--spacing-xxs)]">
          <span className="text-[length:var(--text-xs)] font-medium leading-[var(--leading-xs)] text-[var(--color-text-secondary)]">
            {label}
          </span>

          {state === "loading" ? (
            <Skeleton className="h-8 w-24" />
          ) : state === "error" ? (
            <span className="text-[length:var(--text-display-xs)] leading-[var(--leading-display-xs)] text-[var(--color-text-disabled)]">
              —
            </span>
          ) : (
            <span className="text-[length:var(--text-display-xs)] leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
              {value}
            </span>
          )}
        </div>
      </div>

      <div className="flex h-full flex-col items-end justify-between gap-[var(--spacing-md)]">
        {state === "loading" ? (
          <Skeleton className="h-5 w-12 rounded-full" />
        ) : state === "error" ? (
          <span className="text-[length:var(--text-xs)] text-[var(--color-error-600)]">Couldn&apos;t load</span>
        ) : deltaPct === null || deltaPct === undefined ? null : (
          <span
            className={cn(
              "inline-flex w-fit items-center gap-1 rounded-[var(--radius-full)] px-[var(--spacing-md)] py-[var(--spacing-xxs)] text-[length:var(--text-xs)] font-medium leading-[var(--leading-xs)]",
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
        {state === "success" && (
          <span className="text-[length:var(--text-xxs)] leading-[var(--leading-xxs)] text-[var(--color-text-tertiary)]">
            {deltaLabel}
          </span>
        )}
      </div>
    </div>
  );
}
