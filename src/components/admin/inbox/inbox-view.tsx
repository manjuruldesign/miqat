"use client";

import { Input } from "@/components/ui/input";
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft2, Clock, Filter, InfoCircle, MessageText, Profile, SearchNormal1, Send, TickCircle } from "@/lib/iconsax";
import { Button } from "@/components/ui/button";
import {
  createCustomerFromConversation,
  linkCustomer,
  markRead,
  searchCustomers,
  sendReply,
  sendTemplate,
  updateConversation,
} from "@/lib/inbox/actions";
import {
  CHANNEL_INFO,
  displayName,
  replyWindow,
  type Channel,
  type ConvStatus,
  type ConversationRow,
  type MessageRow,
} from "@/lib/inbox/types";
import { cn } from "@/lib/cn";

type Panel = {
  id: string;
  code: string;
  name: string;
  phone: string | null;
  email: string | null;
  orders: { id: string; status: string; total: number; placed_at: string }[];
} | null;

const bdt = (n: number) => `৳${Math.round(n).toLocaleString("en-IN")}`;
const time = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  return d.toDateString() === today.toDateString()
    ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

export function ChannelDot({ channel, size = 18 }: { channel: Channel; size?: number }) {
  const info = CHANNEL_INFO[channel];
  return (
    <span
      title={info.label}
      aria-label={info.label}
      style={{ background: info.color, width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white ring-2 ring-white"
    >
      {channel === "messenger" ? "f" : channel === "instagram" ? "ig" : "w"}
    </span>
  );
}

function Avatar({ c, size = 40 }: { c: ConversationRow; size?: number }) {
  const name = displayName(c);
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      {c.avatar_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- Meta profile photo URL
        <img src={c.avatar_url} alt="" className="h-full w-full rounded-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[length:var(--text-xs)] font-medium text-[var(--color-brand-600)]">
          {name.replace(/^Test · /, "").split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("")}
        </span>
      )}
      <span className="absolute -bottom-0.5 -right-0.5">
        <ChannelDot channel={c.channel} size={16} />
      </span>
    </span>
  );
}

/** Filter button next to search: opens a menu of conversation views (Open, Unread, Mine…). */
function StatusFilter({ views, view, href }: { views: string[][]; view: string; href: (k: string) => string }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const filtered = view !== "all";
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Filter conversations${filtered ? ` (${views.find(([k]) => k === view)?.[1]})` : ""}`}
        title="Filter"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "relative flex size-14 items-center justify-center rounded-full border transition-colors",
          open || filtered ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)] text-[var(--color-brand-text)]" : "border-[var(--color-border-default)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)]"
        )}
      >
        <Filter size={20} color="currentColor" />
        {filtered && <span aria-hidden className="absolute right-3.5 top-3.5 size-2 rounded-full bg-[var(--color-brand-bg)] ring-2 ring-white" />}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-2 flex w-56 flex-col gap-0.5 rounded-[var(--radius-2xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-1.5 shadow-[0px_12px_32px_0px_rgba(24,24,27,0.12)]">
          <p className="px-3 pb-1 pt-2 text-[length:var(--text-xs)] font-medium text-[var(--color-text-tertiary)]">Show conversations</p>
          {views.map(([k, l]) => (
            <Link
              key={k}
              role="menuitemradio"
              aria-checked={view === k}
              href={href(k)}
              onClick={() => setOpen(false)}
              className={cn(
                "flex h-11 items-center justify-between rounded-[var(--radius-xl)] px-3 text-[length:var(--text-sm)] hover:bg-[var(--color-bg-secondary)]",
                view === k ? "font-medium text-[var(--color-brand-text)]" : "text-[var(--color-text-primary)]"
              )}
            >
              {l}
              {view === k && <TickCircle size={18} variant="Bold" color="currentColor" />}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function InboxView({
  rows,
  selected,
  messages,
  panel,
  quickReplies,
  staff,
  meId,
  connected,
  error,
}: {
  rows: ConversationRow[];
  selected: ConversationRow | null;
  messages: MessageRow[];
  panel: Panel;
  quickReplies: { id: string; title: string; body: string }[];
  staff: { id: string; name: string }[];
  meId: string;
  connected: Record<Channel, boolean>;
  error: string | null;
}) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const view = sp.get("view") ?? "all";
  const [q, setQ] = React.useState(sp.get("q") ?? "");

  // New messages arrive through the webhook — refresh quietly while the tab is visible.
  React.useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 8000);
    return () => clearInterval(id);
  }, [router]);

  React.useEffect(() => {
    if (selected && selected.unread_count > 0) markRead(selected.id).then(() => router.refresh());
  }, [selected, router]);

  const href = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || v === "all") p.delete(k);
      else p.set(k, v);
    }
    const s = p.toString();
    return `${path}${s ? `?${s}` : ""}`;
  };

  const views = [
    ["all", "Open"],
    ["unread", "Unread"],
    ["mine", "Mine"],
    ["unassigned", "Unassigned"],
    ["closed", "Closed"],
  ];

  return (
    <div className="flex h-[calc(100dvh-140px)] min-h-[560px] overflow-hidden rounded-[var(--radius-3xl)] bg-[var(--color-bg-primary)]">
      {/* Conversation list */}
      <aside className={cn("flex w-full flex-col border-r border-[var(--color-border-default)] md:w-[340px] md:shrink-0", selected && "hidden md:flex")}>
        <div className="flex flex-col gap-2 border-b border-[var(--color-border-default)] p-3">
          <div className="flex items-center gap-2">
            <form
              className="min-w-0 flex-1"
              onSubmit={(e) => {
                e.preventDefault();
                router.push(href({ q, c: null }));
              }}
            >
              <label className="flex h-14 items-center gap-2 rounded-full border border-[var(--color-border-default)] px-5">
                <SearchNormal1 size={16} color="currentColor" className="shrink-0 text-[var(--color-text-tertiary)]" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, number or message" className="w-full min-w-0 bg-transparent text-[length:var(--text-sm)] outline-none" aria-label="Search conversations" />
              </label>
            </form>
            <StatusFilter views={views} view={view} href={(k) => href({ view: k, c: null })} />
          </div>
          {view !== "all" && (
            <p className="flex items-center justify-between px-1 text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">
              <span>Showing: <span className="font-medium text-[var(--color-text-primary)]">{views.find(([k]) => k === view)?.[1]}</span></span>
              <Link href={href({ view: null, c: null })} className="font-medium text-[var(--color-brand-text)] hover:underline">Clear</Link>
            </p>
          )}
        </div>
        <ul className="flex-1 overflow-y-auto">
          {error && <li className="p-4 text-[length:var(--text-sm)] text-[var(--color-error-500)]">{error}</li>}
          {rows.length === 0 && !error && (
            <li className="flex flex-col items-center gap-2 px-6 py-16 text-center">
              <MessageText size={28} color="var(--color-text-tertiary)" />
              <p className="text-[length:var(--text-sm)] font-medium">No conversations here</p>
              <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
                {Object.values(connected).some(Boolean) ? "New messages from customers show up here." : "Connect Messenger, Instagram or WhatsApp in Setup, or create test conversations to try it."}
              </p>
              <Link href="/admin/inbox/setup" className="mt-1 text-[length:var(--text-sm)] font-medium text-[var(--color-brand-text)] hover:underline">Inbox setup</Link>
            </li>
          )}
          {rows.map((c) => (
            <li key={c.id}>
              <Link href={href({ c: c.id })} className={cn("flex gap-3 border-b border-[var(--color-border-default)] px-3 py-3 hover:bg-[var(--color-bg-secondary)]", selected?.id === c.id && "bg-[var(--color-brand-50)]")}>
                <Avatar c={c} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className={cn("truncate text-[length:var(--text-sm)]", c.unread_count ? "font-medium text-[var(--color-text-primary)]" : "text-[var(--color-text-primary)]")}>{displayName(c)}</span>
                    {c.last_message_at && <span className="shrink-0 text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{time(c.last_message_at)}</span>}
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span className={cn("truncate text-[length:var(--text-xs)]", c.unread_count ? "text-[var(--color-text-primary)]" : "text-[var(--color-text-tertiary)]")}>{c.last_message_preview ?? ""}</span>
                    {c.unread_count > 0 && <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-bg)] px-1.5 text-[10px] font-medium text-white">{c.unread_count}</span>}
                  </span>
                  {(c.assigned_name || c.customer_id) && (
                    <span className="mt-0.5 block truncate text-[10px] text-[var(--color-text-tertiary)]">
                      {[c.customer_id ? "Linked customer" : null, c.assigned_name ? `→ ${c.assigned_name}` : null].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      {/* Thread */}
      {selected ? (
        <Thread key={selected.id} c={selected} messages={messages} panel={panel} quickReplies={quickReplies} staff={staff} meId={meId} backHref={href({ c: null })} connected={connected[selected.channel] || selected.external_id.startsWith("test-")} />
      ) : (
        <div className="hidden flex-1 flex-col items-center justify-center gap-2 text-center md:flex">
          <MessageText size={32} color="var(--color-text-tertiary)" />
          <p className="text-[length:var(--text-md)] font-medium">Pick a conversation</p>
          <p className="max-w-[320px] text-[length:var(--text-sm)] text-[var(--color-text-tertiary)]">Messenger, Instagram and WhatsApp messages all land here, linked to the customer when we know who they are.</p>
        </div>
      )}
    </div>
  );
}

function Thread({
  c,
  messages,
  panel,
  quickReplies,
  staff,
  meId,
  backHref,
  connected,
}: {
  c: ConversationRow;
  messages: MessageRow[];
  panel: Panel;
  quickReplies: { id: string; title: string; body: string }[];
  staff: { id: string; name: string }[];
  meId: string;
  backHref: string;
  connected: boolean;
}) {
  const router = useRouter();
  const [text, setText] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();
  const [showPanel, setShowPanel] = React.useState(false);
  const [showQuick, setShowQuick] = React.useState(false);
  const [template, setTemplate] = React.useState({ name: "", language: "en" });
  const [now, setNow] = React.useState<number | null>(null);
  const endRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const tick = () => setNow(Date.now());
    const t = setTimeout(tick, 0);
    const id = setInterval(tick, 60_000);
    return () => {
      clearTimeout(t);
      clearInterval(id);
    };
  }, []);
  React.useEffect(() => endRef.current?.scrollIntoView({ block: "end" }), [messages.length]);

  const win = now === null ? { open: true, msLeft: 0 } : replyWindow(c.last_inbound_at, now);
  const hoursLeft = Math.floor(win.msLeft / 3_600_000);
  const minsLeft = Math.floor((win.msLeft % 3_600_000) / 60_000);

  const send = () =>
    start(async () => {
      setError(null);
      const res = await sendReply(c.id, text);
      if (!res.success) setError(res.error);
      else setText("");
      router.refresh();
    });
  const sendTpl = () =>
    start(async () => {
      setError(null);
      const res = await sendTemplate(c.id, template.name.trim(), template.language);
      if (!res.success) setError(res.error);
      router.refresh();
    });
  const update = (patch: { status?: ConvStatus; assigned_to?: string | null }) =>
    start(async () => {
      const res = await updateConversation(c.id, patch);
      if (!res.success) setError(res.error);
      router.refresh();
    });

  return (
    <>
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-[var(--color-border-default)] px-4 py-3">
          <Link href={backHref} className="md:hidden" aria-label="Back to conversations"><ArrowLeft2 size={20} color="currentColor" /></Link>
          <Avatar c={c} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[length:var(--text-sm)] font-medium">{displayName(c)}</p>
            <p className="truncate text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
              {CHANNEL_INFO[c.channel].label}
              {c.contact_handle ? ` · ${c.contact_handle}` : ""}
              {c.channel === "whatsapp" && !c.external_id.startsWith("test-") ? ` · +${c.external_id}` : ""}
              {c.external_id.startsWith("test-") ? " · test conversation" : ""}
            </p>
          </div>
          <select
            value={c.assigned_to ?? ""}
            onChange={(e) => update({ assigned_to: e.target.value || null })}
            aria-label="Assign to"
            className="hidden h-14 rounded-full border border-[var(--color-border-default)] bg-transparent px-4 text-[length:var(--text-xs)] sm:block"
          >
            <option value="">Unassigned</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>{s.id === meId ? `${s.name} (you)` : s.name}</option>
            ))}
          </select>
          {c.status === "closed" ? (
            <Button type="button" size="xsmall" variant="secondary" disabled={pending} onClick={() => update({ status: "open" })}>Reopen</Button>
          ) : (
            <Button type="button" size="xsmall" variant="secondary" disabled={pending} onClick={() => update({ status: "closed" })}>
              <TickCircle size={16} color="currentColor" /> Close
            </Button>
          )}
          <button type="button" onClick={() => setShowPanel((s) => !s)} aria-label="Customer details" className="flex size-9 items-center justify-center rounded-full border border-[var(--color-border-default)] lg:hidden">
            <Profile size={18} color="currentColor" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto bg-[var(--color-bg-secondary)] px-4 py-4">
          <ol className="flex flex-col gap-2">
            {messages.map((m, i) => {
              const out = m.direction === "out";
              const newDay = i === 0 || new Date(messages[i - 1].created_at).toDateString() !== new Date(m.created_at).toDateString();
              return (
                <React.Fragment key={m.id}>
                  {newDay && (
                    <li className="my-2 text-center text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
                      {new Date(m.created_at).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}
                    </li>
                  )}
                  <li className={cn("flex", out ? "justify-end" : "justify-start")}>
                    <div className={cn("max-w-[78%] rounded-[18px] px-3.5 py-2", out ? (m.status === "failed" ? "bg-[var(--color-error-50)] text-[var(--color-text-primary)]" : "bg-[var(--color-brand-bg)] text-white") : "bg-white text-[var(--color-text-primary)]")}>
                      {m.body && <p className="whitespace-pre-wrap break-words text-[length:var(--text-sm)]">{m.body}</p>}
                      {m.attachments.map((a, j) =>
                        a.type === "image" && a.url ? (
                          // eslint-disable-next-line @next/next/no-img-element -- Meta attachment URL
                          <img key={j} src={a.url} alt="Attachment from customer" className="mt-1 max-h-60 rounded-xl" />
                        ) : (
                          <p key={j} className="mt-1 text-[length:var(--text-xs)] italic opacity-80">
                            📎 {a.name ?? a.type}{a.url ? <> · <a href={a.url} target="_blank" rel="noreferrer" className="underline">open</a></> : " · open it in the Meta app"}
                          </p>
                        )
                      )}
                      <p className={cn("mt-0.5 text-right text-[10px]", out && m.status !== "failed" ? "text-white/70" : "text-[var(--color-text-tertiary)]")}>
                        {out && m.sent_by_name ? `${m.sent_by_name} · ` : ""}
                        {new Date(m.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                        {out && ` · ${m.status === "failed" ? "Not sent" : m.status === "read" ? "Seen" : m.status === "delivered" ? "Delivered" : "Sent"}`}
                      </p>
                      {m.status === "failed" && m.error && <p className="text-[length:var(--text-xs)] text-[var(--color-error-600)]">{m.error}</p>}
                    </div>
                  </li>
                </React.Fragment>
              );
            })}
          </ol>
          <div ref={endRef} />
        </div>

        <footer className="flex flex-col gap-2 border-t border-[var(--color-border-default)] p-3">
          {!connected && (
            <p className="flex items-center gap-2 rounded-[var(--radius-xl)] bg-[var(--color-warning-50)] px-3 py-2 text-[length:var(--text-xs)] text-[var(--color-warning-800)]">
              <InfoCircle size={14} color="currentColor" /> {CHANNEL_INFO[c.channel].short} isn&apos;t connected yet — replies can&apos;t be sent. <Link href="/admin/inbox/setup" className="font-medium underline">Setup</Link>
            </p>
          )}
          {error && <p role="alert" className="text-[length:var(--text-xs)] text-[var(--color-error-500)]">{error}</p>}
          {win.open ? (
            <>
              <div className="flex items-center justify-between text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
                <span className="flex items-center gap-1"><Clock size={12} color="currentColor" /> Reply window: {hoursLeft}h {minsLeft}m left</span>
                <button type="button" onClick={() => setShowQuick((s) => !s)} className="font-medium text-[var(--color-brand-text)]">Quick replies</button>
              </div>
              {showQuick && (
                <div className="flex flex-wrap gap-1.5">
                  {quickReplies.map((r) => (
                    <button key={r.id} type="button" onClick={() => { setText(r.body); setShowQuick(false); }} title={r.body} className="inline-flex h-14 whitespace-nowrap items-center rounded-full border border-[var(--color-border-default)] px-5 text-[length:var(--text-sm)] hover:bg-[var(--color-bg-secondary)]">
                      {r.title}
                    </button>
                  ))}
                  <Link href="/admin/inbox/setup#quick-replies" className="px-2 py-1 text-[length:var(--text-xs)] text-[var(--color-brand-text)]">Manage</Link>
                </div>
              )}
              <div className="flex items-end gap-2">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && text.trim() && !pending) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  rows={2}
                  maxLength={2000}
                  placeholder={`Reply on ${CHANNEL_INFO[c.channel].short} · Enter to send, Shift+Enter for a new line`}
                  className="max-h-40 min-h-[44px] flex-1 resize-y rounded-[var(--radius-2xl)] border border-[var(--color-border-default)] px-3 py-2 text-[length:var(--text-sm)] outline-none focus:border-[var(--color-brand-500)]"
                  aria-label="Reply"
                />
                <Button type="button" disabled={!text.trim() || pending} onClick={send} aria-label="Send">
                  <Send size={18} color="currentColor" />
                </Button>
              </div>
            </>
          ) : c.channel === "whatsapp" ? (
            <div className="flex flex-col gap-2">
              <p className="text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">It&apos;s been over 24 hours since their last message. WhatsApp only allows an approved message template until they reply.</p>
              <div className="flex gap-2">
                <Input size="sm" containerClassName="min-w-0 flex-1" value={template.name} onChange={(e) => setTemplate({ ...template, name: e.target.value })} placeholder="Template name, e.g. order_update" aria-label="Template name" />
                <Input size="sm" containerClassName="w-24 shrink-0" value={template.language} onChange={(e) => setTemplate({ ...template, language: e.target.value })} aria-label="Template language" />
                <Button type="button" size="small" disabled={!template.name.trim() || pending} onClick={sendTpl}>Send template</Button>
              </div>
            </div>
          ) : (
            <p className="rounded-[var(--radius-xl)] bg-[var(--color-bg-secondary)] px-3 py-2 text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">
              It&apos;s been over 24 hours since their last message. {CHANNEL_INFO[c.channel].short} doesn&apos;t allow a reply until they write again
              {panel?.phone ? <> — you could call them on <a className="font-medium underline" href={`tel:${panel.phone.replace(/[^\d+]/g, "")}`}>{panel.phone}</a></> : ""}.
            </p>
          )}
        </footer>
      </section>

      <ContactPanel c={c} panel={panel} open={showPanel} onClose={() => setShowPanel(false)} />
    </>
  );
}

function ContactPanel({ c, panel, open, onClose }: { c: ConversationRow; panel: Panel; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [results, setResults] = React.useState<{ id: string; name: string; phone: string | null }[]>([]);
  const [creating, setCreating] = React.useState(false);
  const [form, setForm] = React.useState({ name: (c.contact_name ?? "").replace(/^Test · /, ""), phone: c.channel === "whatsapp" && !c.external_id.startsWith("test-") ? `+${c.external_id}` : "" });
  const [error, setError] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();

  React.useEffect(() => {
    if (q.trim().length < 2) return;
    const t = setTimeout(() => searchCustomers(q).then(setResults), 250);
    return () => clearTimeout(t);
  }, [q]);

  const link = (id: string | null) =>
    start(async () => {
      setError(null);
      const res = await linkCustomer(c.id, id);
      if (!res.success) setError(res.error);
      setQ("");
      setResults([]);
      router.refresh();
    });
  const create = () =>
    start(async () => {
      setError(null);
      const res = await createCustomerFromConversation(c.id, form.name, form.phone);
      if (!res.success) return setError(res.error);
      setCreating(false);
      router.refresh();
    });

  return (
    <aside className={cn("w-[300px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-[var(--color-border-default)] p-4", open ? "fixed inset-y-0 right-0 z-40 flex bg-[var(--color-bg-primary)] shadow-xl" : "hidden lg:flex")}>
      <div className="flex items-center justify-between">
        <h2 className="text-[length:var(--text-sm)] font-medium">Customer</h2>
        {open && <button type="button" onClick={onClose} className="text-[length:var(--text-xs)] lg:hidden">Close</button>}
      </div>
      {error && <p role="alert" className="text-[length:var(--text-xs)] text-[var(--color-error-500)]">{error}</p>}
      {panel ? (
        <div className="flex flex-col gap-3">
          <div className="rounded-[var(--radius-2xl)] border border-[var(--color-border-default)] p-3">
            <Link href={`/admin/customers/${panel.id}`} className="text-[length:var(--text-sm)] font-medium hover:text-[var(--color-brand-text)]">{panel.name}</Link>
            <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{panel.code}</p>
            {panel.phone && <p className="mt-1 text-[length:var(--text-xs)]">{panel.phone}</p>}
            {panel.email && <p className="text-[length:var(--text-xs)]">{panel.email}</p>}
            <button type="button" disabled={pending} onClick={() => link(null)} className="mt-2 text-[length:var(--text-xs)] text-[var(--color-error-500)] hover:underline">Unlink</button>
          </div>
          <div>
            <p className="mb-1 text-[length:var(--text-xs)] font-medium text-[var(--color-text-secondary)]">Recent orders</p>
            {panel.orders.length === 0 ? (
              <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">No orders yet.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {panel.orders.map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between rounded-[var(--radius-xl)] px-2 py-1.5 text-[length:var(--text-xs)] hover:bg-[var(--color-bg-secondary)]">
                      <span>#{o.id.slice(0, 8).toUpperCase()} · <span className="capitalize">{o.status}</span></span>
                      <span className="font-medium">{bdt(o.total)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : creating ? (
        <div className="flex flex-col gap-2">
          <Input size="sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" aria-label="Customer name" />
          <Input size="sm" phone value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Mobile (optional)" aria-label="Customer mobile" />
          <div className="flex gap-2">
            <Button type="button" size="small" disabled={pending} onClick={create}>Create and link</Button>
            <Button type="button" size="small" variant="tertiary" onClick={() => setCreating(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
            Not linked to a customer yet.{c.channel === "whatsapp" ? " WhatsApp numbers link automatically when they match a customer's phone." : ""}
          </p>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find customer by name or phone" className="h-14 rounded-full border border-[var(--color-border-default)] px-5 text-[length:var(--text-sm)]" aria-label="Find customer" />
          {results.length > 0 && q.trim().length >= 2 && (
            <ul className="flex flex-col rounded-[var(--radius-2xl)] border border-[var(--color-border-default)] p-1">
              {results.map((r) => (
                <li key={r.id}>
                  <button type="button" disabled={pending} onClick={() => link(r.id)} className="flex w-full flex-col rounded-[var(--radius-xl)] px-3 py-2 text-left hover:bg-[var(--color-bg-secondary)]">
                    <span className="text-[length:var(--text-sm)]">{r.name}</span>
                    <span className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{r.phone ?? "No phone"}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Button type="button" size="small" variant="secondary" onClick={() => setCreating(true)}>New customer from this chat</Button>
        </div>
      )}
      <div className="mt-auto rounded-[var(--radius-2xl)] bg-[var(--color-bg-secondary)] p-3 text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">
        <p className="font-medium text-[var(--color-text-primary)]">{CHANNEL_INFO[c.channel].label}</p>
        <p>Status: <span className="capitalize">{c.status}</span></p>
        {c.last_inbound_at && <p>Last message from them: {new Date(c.last_inbound_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>}
      </div>
    </aside>
  );
}
