import Link from "next/link";
import { getAdminMe } from "@/lib/settings/admin";
import { getContactPanel, getThread, listConversations, listQuickReplies, staffOptions } from "@/lib/inbox/queries";
import { channelStatus } from "@/lib/inbox/meta";
import { InboxView } from "@/components/admin/inbox/inbox-view";
import type { Channel } from "@/lib/inbox/types";
import { buttonVariants } from "@/components/ui/button";

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string; view?: string; channel?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const me = await getAdminMe();
  const view = (["all", "unread", "mine", "unassigned", "closed"].includes(sp.view ?? "") ? sp.view : "all") as "all";
  const channel = (["messenger", "instagram", "whatsapp"].includes(sp.channel ?? "") ? sp.channel : "all") as Channel | "all";

  const [{ rows, error }, quickReplies, staff] = await Promise.all([
    listConversations({ view, channel, q: sp.q }, me?.id ?? ""),
    listQuickReplies(),
    staffOptions(),
  ]);
  // A conversation opened by link stays visible even if the current filter would hide it.
  let selected = rows.find((r) => r.id === sp.c) ?? null;
  if (sp.c && !selected) {
    const { rows: all } = await listConversations({ view: "all" }, me?.id ?? "");
    const { rows: closed } = await listConversations({ view: "closed" }, me?.id ?? "");
    selected = [...all, ...closed].find((r) => r.id === sp.c) ?? null;
  }
  const [{ messages }, panel] = selected ? await Promise.all([getThread(selected.id), getContactPanel(selected.customer_id)]) : [{ messages: [] }, null];
  const status = channelStatus();
  const unread = rows.filter((r) => r.unread_count > 0).length;

  return (
    <div className="flex flex-col gap-[var(--spacing-lg)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)]">Inbox</h1>
          <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
            Messenger, Instagram and WhatsApp in one place{unread ? ` · ${unread} unread` : ""}
          </p>
        </div>
        <Link href="/admin/inbox/setup" className={buttonVariants({ variant: "secondary" })}>
          {status.messenger || status.instagram || status.whatsapp ? "Channels" : "Connect channels"}
        </Link>
      </div>
      <InboxView
        rows={rows}
        selected={selected}
        messages={messages}
        panel={panel}
        quickReplies={quickReplies}
        staff={staff}
        meId={me?.id ?? ""}
        connected={{ messenger: status.messenger, instagram: status.instagram, whatsapp: status.whatsapp }}
        error={error}
      />
    </div>
  );
}
