"use client";

import { cn } from "@/lib/cn";
import type { DateRangeKey } from "@/lib/dashboard/format";

const OPTIONS: { key: DateRangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
];

export function DateRangeSwitch({
  value,
  onChange,
}: {
  value: DateRangeKey;
  onChange: (value: DateRangeKey) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Date range"
      className="inline-flex items-center gap-0.5 rounded-[var(--radius-full)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-1"
    >
      {OPTIONS.map((opt) => (
        <button
          key={opt.key}
          type="button"
          role="tab"
          aria-selected={value === opt.key}
          onClick={() => onChange(opt.key)}
          className={cn(
            "rounded-[var(--radius-full)] px-[var(--spacing-xl)] py-[var(--spacing-md)] text-[length:var(--text-sm)] font-medium transition-colors",
            value === opt.key
              ? "bg-[var(--color-brand-bg)] text-[var(--color-brand-on-brand)]"
              : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
