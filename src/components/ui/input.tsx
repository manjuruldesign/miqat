"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { InfoCircle } from "iconsax-react";

/**
 * MIQAT text input — Figma "Text Input" component (Normal/Large).
 * Confirmed from Figma (node 53:3053 and the Admin Sign In screens):
 *  - Default: white bg, 1px neutral-200 border, pill, px-3xl(24)/py-xl(16)
 *  - Focus:   border brand-500 + shadow-focus-brand
 *  - Error:   border error-300 + shadow-focus-error, hint row turns red
 *  - Hint/Error row: 16px alert-circle icon + text-md, error-500 when invalid
 */
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      containerClassName,
      label,
      leadingIcon,
      trailingIcon,
      error,
      hint,
      id,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [focused, setFocused] = React.useState(false);
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const message = error ?? hint;

    return (
      <div className={cn("flex w-full flex-col items-start gap-1.5", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="w-full text-[length:var(--text-md)] leading-[var(--leading-md)] font-medium tracking-[var(--tracking-regular)] text-[var(--color-neutral-900)]"
          >
            {label}
          </label>
        )}
        <div
          className={cn(
            "flex w-full items-center gap-2 rounded-[var(--radius-full)] border bg-white px-6 py-4 transition-shadow",
            error
              ? "border-[var(--color-error-300)] shadow-focus-error"
              : focused
                ? "border-[var(--color-brand-500)] shadow-focus-brand"
                : "border-[var(--color-border-default)]"
          )}
        >
          {leadingIcon && (
            <span className="shrink-0 text-[var(--color-neutral-500)]">{leadingIcon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={!!error}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            className={cn(
              "w-full min-w-0 flex-1 bg-transparent text-[length:var(--text-md)] leading-[var(--leading-md)] tracking-[var(--tracking-regular)] text-[var(--color-neutral-900)] placeholder:text-[var(--color-neutral-500)] focus:outline-none",
              className
            )}
            {...props}
          />
          {trailingIcon && <span className="shrink-0 text-[var(--color-neutral-500)]">{trailingIcon}</span>}
        </div>
        {message && (
          <div
            className={cn(
              "flex w-full items-center gap-1 text-[length:var(--text-md)] leading-[1.5]",
              error ? "text-[var(--color-error-500)]" : "text-[var(--color-neutral-500)]"
            )}
          >
            {error && <InfoCircle variant="Linear" size={16} className="shrink-0" />}
            <span className="flex-1">{message}</span>
          </div>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";
