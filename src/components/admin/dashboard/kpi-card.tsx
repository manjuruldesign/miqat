import type { ComponentType } from "react";
import { cn } from "@/lib/cn";
import { ArrowUpIcon } from "@/components/icons";
import { Skeleton } from "@/components/admin/dashboard/skeleton";

export interface KpiCardProps {
  label: string;
  icon: ComponentType<{ className?: string }>;
  state: "loading" | "error" | "success";
  value?: string;
  deltaPct?: number | null;
  deltaLabel?: string;
}

export function KpiCard({ label, icon: Icon, state, value, deltaPct, deltaLabel }: KpiCardProps) {
  return (
    <div className="flex flex-col gap-[var(--spacing-lg)] rounded-[var(--radius-2xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-[var(--spacing-xl)] shadow-[var(--shadow-xs)]">
      <div className="flex items-center justify-between">
        <span className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">{label}</span>
        <span className="flex size-8 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-brand-bg)] text-[var(--color-brand-on-brand)]">
          <Icon className="size-4" />
        </span>
      </div>

      {state === "loading" ? (
        <>
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-4 w-20" />
        </>
      ) : state === "error" ? (
        <>
          <span className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-disabled)]">
            —
          </span>
          <span className="text-[length:var(--text-xs)] text-[var(--color-error-600)]">Couldn&apos;t load</span>
        </>
      ) : (
        <>
          <span className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
            {value}
          </span>
          {deltaPct === null || deltaPct === undefined ? (
            <span className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{deltaLabel}</span>
          ) : (
            <span
              className={cn(
                "inline-flex w-fit items-center gap-1 rounded-[var(--radius-full)] px-[var(--spacing-md)] py-0.5 text-[length:var(--text-xs)] font-medium",
                deltaPct >= 0
                  ? "bg-[var(--color-status-success-bg-subtle)] text-[var(--color-status-success-text)]"
                  : "bg-[var(--color-status-error-bg-subtle)] text-[var(--color-status-error-text)]"
              )}
            >
              <ArrowUpIcon className={cn("size-3", deltaPct < 0 && "rotate-180")} />
              {Math.abs(deltaPct).toFixed(1)}% {deltaLabel}
            </span>
          )}
        </>
      )}
    </div>
  );
}
