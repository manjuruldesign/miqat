import "server-only";
import { createClient } from "@/lib/supabase/server";
import { customerCode } from "@/lib/customers/types";
import type { Channel, ConvStatus, ConversationRow, MessageRow } from "@/lib/inbox/types";

export interface InboxFilters {
  view?: "all" | "unread" | "mine" | "unassigned" | "closed";
  channel?: Channel | "all";
  q?: string;
}

export async function listConversations(f: InboxFilters, meId: string): Promise<{ rows: ConversationRow[]; error: string | null }> {
  const supabase = await createClient();
  let query = supabase
    .from("inbox_conversations")
    .select("*, customers(full_name)")
    .order("last_message_at", { ascending: false, nullsFirst: false })
    .limit(200);
  if (f.channel && f.channel !== "all") query = query.eq("channel", f.channel);
  if (f.view === "closed") query = query.eq("status", "closed");
  else query = query.neq("status", "closed");
  if (f.view === "unread") query = query.gt("unread_count", 0);
  if (f.view === "mine") query = query.eq("assigned_to", meId);
  if (f.view === "unassigned") query = query.is("assigned_to", null);

  const [{ data, error }, staff] = await Promise.all([query, supabase.from("profiles").select("id, full_name")]);
  if (error) return { rows: [], error: error.message };
  const who = new Map((staff.data ?? []).map((p) => [p.id, p.full_name ?? "Staff"]));
  let rows: ConversationRow[] = (data ?? []).map((c) => {
    const cust = c.customers as unknown as { full_name: string } | { full_name: string }[] | null;
    return {
      id: c.id,
      channel: c.channel as Channel,
      external_id: c.external_id,
      customer_id: c.customer_id,
      customer_name: (Array.isArray(cust) ? cust[0]?.full_name : cust?.full_name) ?? null,
      contact_name: c.contact_name,
      contact_handle: c.contact_handle,
      avatar_url: c.avatar_url,
      status: c.status as ConvStatus,
      assigned_to: c.assigned_to,
      assigned_name: c.assigned_to ? who.get(c.assigned_to) ?? "Staff" : null,
      unread_count: c.unread_count,
      last_message_at: c.last_message_at,
      last_message_preview: c.last_message_preview,
      last_inbound_at: c.last_inbound_at,
    };
  });
  const q = f.q?.trim().toLowerCase();
  if (q) {
    const digits = q.replace(/\D/g, "");
    rows = rows.filter(
      (r) =>
        [r.customer_name, r.contact_name, r.contact_handle, r.last_message_preview].some((v) => v?.toLowerCase().includes(q)) ||
        (digits.length >= 4 && r.external_id.includes(digits))
    );
  }
  return { rows, error: null };
}

export async function getThread(id: string): Promise<{ messages: MessageRow[] }> {
  const supabase = await createClient();
  const [{ data }, staff] = await Promise.all([
    supabase.from("inbox_messages").select("*").eq("conversation_id", id).order("created_at").limit(500),
    supabase.from("profiles").select("id, full_name"),
  ]);
  const who = new Map((staff.data ?? []).map((p) => [p.id, p.full_name ?? "Staff"]));
  return {
    messages: (data ?? []).map((m) => ({
      id: m.id,
      direction: m.direction as "in" | "out",
      body: m.body,
      attachments: (Array.isArray(m.attachments) ? m.attachments : []) as MessageRow["attachments"],
      status: m.status as MessageRow["status"],
      error: m.error,
      sent_by_name: m.sent_by ? who.get(m.sent_by) ?? "Staff" : m.source === "meta_app" ? "Sent from Meta" : null,
      source: m.source as MessageRow["source"],
      created_at: m.created_at,
    })),
  };
}

/** Linked customer's essentials for the side panel. */
export async function getContactPanel(customerId: string | null) {
  if (!customerId) return null;
  const supabase = await createClient();
  const [{ data: c }, { data: orders }] = await Promise.all([
    supabase.from("customers").select("id, customer_no, full_name, phone, email, source").eq("id", customerId).maybeSingle(),
    supabase.from("orders").select("id, status, total, placed_at").eq("customer_id", customerId).order("placed_at", { ascending: false }).limit(5),
  ]);
  if (!c) return null;
  return {
    id: c.id,
    code: customerCode(c.customer_no),
    name: c.full_name,
    phone: c.phone,
    email: c.email,
    orders: (orders ?? []).map((o) => ({ id: o.id, status: o.status, total: Number(o.total), placed_at: o.placed_at })),
  };
}

export async function listQuickReplies() {
  const supabase = await createClient();
  const { data } = await supabase.from("inbox_quick_replies").select("id, title, body").order("title");
  return data ?? [];
}

export async function inboxUnreadCount(): Promise<number> {
  const supabase = await createClient();
  const { data } = await supabase.from("inbox_conversations").select("unread_count").neq("status", "closed").gt("unread_count", 0);
  return (data ?? []).length;
}

export async function staffOptions() {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id, full_name");
  return (data ?? []).map((p) => ({ id: p.id, name: p.full_name ?? "Staff" }));
}
