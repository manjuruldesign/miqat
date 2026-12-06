"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Add } from "@/lib/iconsax";

const DISMISS_KEY = "miqat_announcement_dismissed";

/** Short stable id for the current message, so a new announcement shows even if an old one was closed. */
const idOf = (text: string) => String([...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7));

/**
 * Top announcement banner — dismissible. The close choice is remembered in
 * localStorage so the banner stays hidden across visits once closed.
 */
export function AnnouncementBanner({ badge, text, link }: { badge: string; text: string; link: string }) {
  const id = idOf(text);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        if (window.localStorage.getItem(DISMISS_KEY) === id) setDismissed(true);
      } catch {
        // ignore (private browsing / storage disabled)
      }
    }, 0);
    return () => clearTimeout(t);
  }, [id]);

  if (dismissed || !text) return null;

  function handleDismiss() {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, id);
    } catch {
      // ignore (private browsing / storage disabled)
    }
  }

  return (
    <div className="relative flex w-full items-center justify-center gap-3 bg-[var(--color-greyscale-900,#0c0a20)] py-[10px] pl-4 pr-11 text-center sm:px-12">
      {badge && (
        <span className="rounded-full bg-gradient-to-r from-[#f9d65c] to-[#e8a93a] px-2 py-[2px] text-[10px] font-medium tracking-[-0.1px] text-[#3a2a06]">
          {badge}
        </span>
      )}
      {link ? (
        <Link href={link} className="text-xs tracking-[-0.1px] text-white underline-offset-2 hover:underline sm:text-sm">
          {text}
        </Link>
      ) : (
        <p className="text-xs tracking-[-0.1px] text-white sm:text-sm">{text}</p>
      )}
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
