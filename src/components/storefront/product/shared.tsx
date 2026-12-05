"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

export const bdt = (n: number) => `৳${n.toLocaleString("en-US")}`;

const STAR = "M12 2.5l2.95 5.98 6.6.96-4.78 4.65 1.13 6.57L12 17.56l-5.9 3.1 1.13-6.57L2.45 9.44l6.6-.96L12 2.5z";

/** Five maroon stars; fills to the nearest whole star. */
export function Stars({ value, size = 14, gap = 2 }: { value: number; size?: number; gap?: number }) {
  const full = Math.round(value);
  return (
    <span className="flex" style={{ gap }} role="img" aria-label={`Rated ${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden>
          <path d={STAR} fill={i < full ? "#89122e" : "none"} stroke={i < full ? "#89122e" : "#cacfd8"} strokeWidth={i < full ? 0 : 1.5} strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}

export function StarPath({ on, size = 32 }: { on: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d={STAR} fill={on ? "#89122e" : "none"} stroke={on ? "#89122e" : "#cacfd8"} strokeWidth={on ? 0 : 1.3} strokeLinejoin="round" />
    </svg>
  );
}

export function CloseButton({ onClick, className = "" }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-label="Close"
      onClick={onClick}
      className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f5f7fa] text-[#181b25] transition-colors hover:bg-[#e1e4ea] ${className}`}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </button>
  );
}

/** Centered dialog with the Figma overlay; Escape and backdrop close it. */
export function Dialog({
  open,
  onClose,
  label,
  className = "",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    ref.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 md:p-4">
      <div aria-hidden onClick={onClose} className="absolute inset-0 animate-[fadeIn_150ms_ease-out] bg-[rgba(12,10,32,0.5)]" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`relative flex max-h-[calc(100dvh-24px)] w-full animate-[modalIn_180ms_ease-out] flex-col overflow-hidden rounded-3xl bg-white shadow-[0px_24px_48px_-12px_rgba(31,5,20,0.18)] outline-none ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

export const btnSecondary =
  "flex flex-1 items-center justify-center gap-2 rounded-full border border-[#e1e4ea] bg-white px-5 py-4 text-base font-medium leading-6 tracking-[-0.1px] text-[#181b25] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#f5f7fa] disabled:opacity-40";
export const btnPrimary =
  "flex flex-1 items-center justify-center gap-2 rounded-full bg-[#89122e] px-5 py-4 text-base font-medium leading-6 tracking-[-0.1px] text-white transition-colors hover:bg-[#750d2e] disabled:cursor-not-allowed disabled:bg-[#f9d4cc] disabled:text-white disabled:opacity-100 disabled:shadow-none disabled:hover:bg-[#f9d4cc]";
