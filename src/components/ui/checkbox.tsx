"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

/** Minimal checkmark glyph for the checked state (UI chrome, not a content icon). */
function CheckGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" {...props}>
      <path
        d="M3 7.25 5.75 10 11 4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * MIQAT Checkbox — Figma "Checkbox" component (Medium size).
 * Confirmed from Figma (node 53:3407 / 53:3411):
 *  - Unchecked: bg white, 1px neutral-200 border, radius-sm (6px)
 *  - Checked:   bg + border brand-500, white check glyph inset ~15%
 */
export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  label?: React.ReactNode;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, checked, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    const box = (
      <span
        className={cn(
          "relative flex size-5 shrink-0 items-center justify-center overflow-clip rounded-[var(--radius-sm)] border transition-colors",
          checked
            ? "border-[var(--color-brand-500)] bg-[var(--color-brand-500)]"
            : "border-[var(--color-border-default)] bg-white",
          className
        )}
      >
        {checked && <CheckGlyph className="size-3.5 text-white" />}
      </span>
    );

    const input = (
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        checked={checked}
        className="peer sr-only"
        {...props}
      />
    );

    if (!label) {
      return (
        <span className="relative inline-flex">
          {input}
          {box}
        </span>
      );
    }

    return (
      <label
        htmlFor={inputId}
        className="flex w-full items-center gap-2 text-[length:var(--text-md)] leading-[var(--leading-md)] tracking-[var(--tracking-regular)] text-[var(--color-text-primary)]"
      >
        {input}
        {box}
        {label}
      </label>
    );
  }
);
Checkbox.displayName = "Checkbox";
