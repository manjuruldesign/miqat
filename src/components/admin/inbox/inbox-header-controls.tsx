"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Link21 } from "@/lib/iconsax";
import { ChannelDot } from "@/components/admin/inbox/inbox-view";
import { CHANNEL_INFO, type Channel } from "@/lib/inbox/types";
import { cn } from "@/lib/cn";

const CHANNELS = ["all", "messenger", "instagram", "whatsapp"] as const;

/** Channel tabs + icon-only "Connect channels" for the inbox page header. */
export function InboxHeaderControls({ connected }: { connected: Record<Channel, boolean> }) {
  const path = usePathname();
  const sp = useSearchParams();
  const active = sp.get("channel") ?? "all";
  const anyConnected = Object.values(connected).some(Boolean);

  const href = (ch: (typeof CHANNELS)[number]) => {
    const p = new URLSearchParams(sp.toString());
    p.delete("c");
    if (ch === "all") p.delete("channel");
    else p.set("channel", ch);
    const s = p.toString();
    return `${path}${s ? `?${s}` : ""}`;
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <nav aria-label="Channels" className="flex h-14 items-center gap-1 rounded-full bg-[var(--color-bg-primary)] p-1">
        {CHANNELS.map((ch) => {
          const on = active === ch;
          return (
            <Link
              key={ch}
              href={href(ch)}
              aria-current={on ? "page" : undefined}
              className={cn(
                "flex h-full items-center gap-2 whitespace-nowrap rounded-full px-4 text-[length:var(--text-sm)] font-medium transition-colors",
                on ? "bg-[var(--color-brand-bg)] text-white" : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]"
              )}
            >
              {ch !== "all" && <ChannelDot channel={ch} size={16} />}
              {ch === "all" ? "All" : CHANNEL_INFO[ch].short}
              {ch !== "all" && !connected[ch] && <span className="sr-only"> (not connected)</span>}
            </Link>
          );
        })}
      </nav>
      <Link
        href="/admin/inbox/setup"
        aria-label={anyConnected ? "Channel settings" : "Connect channels"}
        title={anyConnected ? "Channel settings" : "Connect channels"}
        className="relative flex size-14 items-center justify-center rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-secondary)]"
      >
        <Link21 size={22} color="currentColor" />
        {!anyConnected && <span aria-hidden className="absolute right-3 top-3 size-2 rounded-full bg-[var(--color-warning-500,#f59e0b)] ring-2 ring-white" />}
      </Link>
    </div>
  );
}
