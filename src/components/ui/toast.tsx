"use client";

import * as React from "react";
import { TickCircleIcon, CloseIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

/**
 * Success toast — Figma "Toast" component seen on the Admin Sign In /
 * Signed out screen (node 4283:118465). Success-only for now; extend with a
 * `variant` prop if an error/info toast is needed elsewhere.
 */
export function SuccessToast({
  title,
  description,
  onDismiss,
  className,
}: {
  title: string;
  description?: string;
  onDismiss?: () => void;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex w-full max-w-[390px] items-start gap-3 rounded-[var(--radius-xl)] bg-[var(--color-success-50)] px-3.5 pt-3.5 pb-4 shadow-lg",
        className
      )}
    >
      <TickCircleIcon className="size-5 shrink-0 text-[var(--color-success-500)]" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="w-full text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium text-[var(--color-neutral-900)]">
          {title}
        </p>
        {description && (
          <p className="w-full text-[length:var(--text-sm)] leading-[20px] text-[var(--color-neutral-600)]">
            {description}
          </p>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="shrink-0 text-[var(--color-neutral-500)] hover:text-[var(--color-neutral-900)]"
        >
          <CloseIcon className="size-5" />
        </button>
      )}
    </div>
  );
}
