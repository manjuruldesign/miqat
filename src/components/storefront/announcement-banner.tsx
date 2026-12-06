"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Add } from "@/lib/iconsax";

const DISMISS_KEY = "miqat_announcement_dismissed";

/** Short stable id for the current message, so a new announcement shows even if an old one was closed. */
const idOf = (text: string) => String([...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7));

/** Scroll positions for hiding/showing. The gap stops flicker when the bar's own height leaves the page. */
const HIDE_AFTER = 48;
const SHOW_BELOW = 4;

/**
 * Top announcement banner — dismissible. The close choice is remembered in
 * localStorage so the banner stays hidden across visits once closed.
 * It also slides away while the visitor scrolls down and comes back at the top of the page.
 */
export function AnnouncementBanner({ badge, text, link }: { badge: string; text: string; link: string }) {
  const id = idOf(text);
  const [dismissed, setDismissed] = useState(false);
  const [scrolledAway, setScrolledAway] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolledAway((away) => (away ? y > SHOW_BELOW : y > HIDE_AFTER));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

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
    <div
      className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${scrolledAway ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`}
      aria-hidden={scrolledAway || undefined}
      inert={scrolledAway || undefined}
    >
      <div className="min-h-0 overflow-hidden">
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
      </div>
    </div>
  );
}
