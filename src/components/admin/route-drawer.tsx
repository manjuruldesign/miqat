"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CloseCircle } from "@/lib/iconsax";

/**
 * Side drawer for an "Add new" route (e.g. /admin/orders/new). The page renders the list behind it,
 * so the URL stays shareable: refresh or a shared link reopens the drawer over the list.
 * Close (button, Esc or backdrop) goes to `closeHref`.
 */
export function RouteDrawer({
  title,
  description,
  closeHref,
  children,
}: {
  title: string;
  description?: string;
  closeHref: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const panelRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const close = React.useCallback(
    () => router.push(closeHref, { scroll: false }),
    [router, closeHref],
  );

  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      // Don't close when Esc is meant for a picker/dialog opened inside the drawer.
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        document.querySelectorAll('[role="dialog"], [role="alertdialog"]')
          .length <= 1
      )
        close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [close]);

  return (
    <div className="fixed inset-0 z-50">
      <div
        aria-hidden
        className="absolute inset-0 animate-[fadeIn_150ms_ease-out] bg-[rgba(26,5,15,0.32)]"
        onClick={close}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full max-w-[720px] animate-[drawerIn_220ms_ease-out] flex-col bg-[var(--color-bg-primary)] shadow-[0px_24px_56px_0px_rgba(26,5,15,0.25)] outline-none sm:inset-y-[var(--spacing-md)] sm:right-[var(--spacing-md)] sm:rounded-[var(--radius-3xl)]"
      >
        <header className="flex items-start justify-between gap-[var(--spacing-lg)] border-b border-[var(--color-border-default)] px-[var(--spacing-2xl)] py-[var(--spacing-xl)]">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-[length:var(--text-xl)] font-medium leading-[var(--leading-xl)] text-[var(--color-text-primary)]"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="flex size-12 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-default)] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)]"
          >
            <CloseCircle size={24} color="currentColor" />
          </button>
        </header>
        <div className="@container min-h-0 flex-1 overflow-y-auto bg-[var(--color-bg-secondary)] px-[var(--spacing-2xl)] py-[var(--spacing-xl)]">
          {children}
        </div>
      </div>
    </div>
  );
}
