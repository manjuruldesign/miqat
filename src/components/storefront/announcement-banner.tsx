"use client";

import { useEffect, useState } from "react";
import { Add } from "@/lib/iconsax";

const DISMISS_KEY = "miqat_announcement_dismissed";

/**
 * Top announcement banner — dismissible. The close choice is remembered in
 * localStorage so the banner stays hidden across visits once closed.
 */
export function AnnouncementBanner() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        if (window.localStorage.getItem(DISMISS_KEY) === "1") setDismissed(true);
      } catch {
        // ignore (private browsing / storage disabled)
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  if (dismissed) return null;

  function handleDismiss() {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore (private browsing / storage disabled)
    }
  }

  return (
    <div className="relative flex w-full items-center justify-center gap-3 bg-[var(--color-greyscale-900,#0c0a20)] py-[10px] pl-4 pr-11 text-center sm:px-12">
      <span className="rounded-full bg-gradient-to-r from-[#f9d65c] to-[#e8a93a] px-2 py-[2px] text-[10px] font-medium tracking-[-0.1px] text-[#3a2a06]">
        NEW
      </span>
      <p className="text-xs tracking-[-0.1px] text-white sm:text-sm">
        The Ramadan edit is here · Cash on delivery across Bangladesh
      </p>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss announcement"
        className="absolute right-4 flex size-5 shrink-0 items-center justify-center text-white/70 transition-colors hover:text-white"
      >
        <Add variant="Linear" size={18} color="currentColor" className="rotate-45" />
      </button>
    </div>
  );
}
