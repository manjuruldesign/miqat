"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { sendText, sendWhatsAppTemplate } from "@/lib/inbox/meta";
import { replyWindow, type Channel, type ConvStatus } from "@/lib/inbox/types";
import { normalizeBdMobile } from "@/lib/customers/types";

type Result<T = object> = ({ success: true } & T) | { success: false; error: string };

async function staff() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, uid: user?.id ?? null };
}
const EXPIRED = { success: false as const, error: "Your session has expired — sign in again." };

/** Send a reply through Meta and record it in the thread (failed sends are kept, with the reason). */
export async function sendReply(conversationId: string, text: string): Promise<Result> {
  const body = text.trim();
  if (!body) return { success: false, error: "Write a message first." };
  if (body.length > 2000) return { success: false, error: "Keep messages under 2,000 characters." };
  const { supabase, uid } = await staff();
  if (!uid) return EXPIRED;

  const { data: c } = await supabase.from("inbox_conversations").select("channel, external_id, last_inbound_at").eq("id", conversationId).maybeSingle();
  if (!c) return { success: false, error: "Conversation not found." };
  if (!replyWindow(c.last_inbound_at, Date.now()).open) {
    return {
      success: false,
      error:
        c.channel === "whatsapp"
          ? "More than 24 hours since their last message — WhatsApp only allows an approved template now."
          : "More than 24 hours since their last message — Meta doesn't allow a reply until they write again.",
    };
  }

  // Test conversations (created from Inbox setup) never reach Meta.
  const res = c.external_id.startsWith("test-")
    ? ({ ok: true, messageId: `test-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` } as const)
    : await sendText(c.channel as Channel, c.external_id, body);
  const now = new Date().toISOString();
  await supabase.from("inbox_messages").insert({
    conversation_id: conversationId,
    direction: "out",
    body,
    external_message_id: res.ok ? res.messageId : null,
    status: res.ok ? "sent" : "failed",
    error: res.ok ? null : res.error,
    sent_by: uid,
    source: "admin",
    created_at: now,
  });
  await supabase
    .from("inbox_conversations")
    .update({ last_message_at: now, last_message_preview: body.slice(0, 140), unread_count: 0 })
    .eq("id", conversationId);
  revalidatePath("/admin/inbox");
  return res.ok ? { success: true } : { success: false, error: res.error };
}

export async function sendTemplate(conversationId: string, name: string, language: string): Promise<Result> {
  if (!/^[a-z0-9_]{1,512}$/.test(name)) return { success: false, error: "Use the template's exact name, e.g. order_update." };
  const { supabase, uid } = await staff();
  if (!uid) return EXPIRED;
  const { data: c } = await supabase.from("inbox_conversations").select("channel, external_id").eq("id", conversationId).maybeSingle();
  if (!c || c.channel !== "whatsapp") return { success: false, error: "Templates are for WhatsApp conversations." };
  const res = await sendWhatsAppTemplate(c.external_id, name, language || "en");
  const now = new Date().toISOString();
  await supabase.from("inbox_messages").insert({
    conversation_id: conversationId,
    direction: "out",
    body: `Template: ${name}`,
    external_message_id: res.ok ? res.messageId : null,
    status: res.ok ? "sent" : "failed",
    error: res.ok ? null : res.error,
    sent_by: uid,
    source: "admin",
    created_at: now,
  });
  await supabase.from("inbox_conversations").update({ last_message_at: now, last_message_preview: `Template: ${name}` }).eq("id", conversationId);
  revalidatePath("/admin/inbox");
  return res.ok ? { success: true } : { success: false, error: res.error };
}

export async function markRead(conversationId: string): Promise<void> {
  const { supabase, uid } = await staff();
  if (!uid) return;
  await supabase.from("inbox_conversations").update({ unread_count: 0 }).eq("id", conversationId).gt("unread_count", 0);
}

export async function updateConversation(
  conversationId: string,
  patch: { status?: ConvStatus; assigned_to?: string | null }
): Promise<Result> {
  const { supabase, uid } = await staff();
  if (!uid) return EXPIRED;
  const { error } = await supabase.from("inbox_conversations").update(patch).eq("id", conversationId);
  if (error) return { success: false, error: error.message };
  revalidatePath("/admin/inbox");
  return { success: true };
}

export async function linkCustomer(conversationId: string, customerId: string | null): Promise<Result> {
  const { supabase, uid } = await staff();
  if (!uid) return EXPIRED;
  const { error } = await supabase.from("inbox_conversations").update({ customer_id: customerId }).eq("id", conversationId);
  if (error) return { success: false, error: error.message };
  revalidatePath("/admin/inbox");
  return { success: true };
}

export async function searchCustomers(q: string): Promise<{ id: string; name: string; phone: string | null }[]> {
  const term = q.trim().replace(/[%,()*\\]/g, " ").trim();
  if (term.length < 2) return [];
  const { supabase, uid } = await staff();
  if (!uid) return [];
  const { data } = await supabase
    .from("customers")
    .select("id, full_name, phone")
    .eq("status", "active")
    .or(`full_name.ilike.%${term}%,phone.ilike.%${term.replace(/\D/g, "") || term}%,email.ilike.%${term}%`)
    .limit(8);
  return (data ?? []).map((c) => ({ id: c.id, name: c.full_name, phone: c.phone }));
}

/** New customer from a conversation (source = the channel), then linked. */
export async function createCustomerFromConversation(conversationId: string, name: string, phone: string): Promise<Result<{ customerId: string }>> {
  const n = name.trim();
  if (!n) return { success: false, error: "Enter their name." };
  const p = phone.trim() ? normalizeBdMobile(phone) : null;
  if (phone.trim() && !p) return { success: false, error: "Use an 11-digit Bangladesh mobile number, or leave it empty." };
  const { supabase, uid } = await staff();
  if (!uid) return EXPIRED;
  const { data: c } = await supabase.from("inbox_conversations").select("channel, contact_handle, contact_name").eq("id", conversationId).maybeSingle();
  if (!c) return { success: false, error: "Conversation not found." };
  const source = c.channel === "messenger" ? "facebook" : (c.channel as "instagram" | "whatsapp");
  const { data: created, error } = await supabase
    .from("customers")
    .insert({
      full_name: n,
      phone: p,
      source,
      social_handle: c.contact_handle || (c.contact_name ? `${c.channel === "messenger" ? "Facebook" : c.channel === "instagram" ? "Instagram" : "WhatsApp"}: ${c.contact_name}` : null),
      created_by: uid,
    })
    .select("id")
    .single();
  if (error) return { success: false, error: error.message };
  await supabase.from("customer_activity").insert({ customer_id: created.id, kind: "created", summary: `Customer created · from ${source === "facebook" ? "Facebook Messenger" : source === "instagram" ? "Instagram DM" : "WhatsApp"} inbox`, actor_id: uid });
  await supabase.from("inbox_conversations").update({ customer_id: created.id }).eq("id", conversationId);
  revalidatePath("/admin/inbox");
  return { success: true, customerId: created.id };
}

export async function saveQuickReply(title: string, body: string): Promise<Result> {
  if (!title.trim() || !body.trim()) return { success: false, error: "Add a title and the message." };
  const { supabase, uid } = await staff();
  if (!uid) return EXPIRED;
  const { error } = await supabase.from("inbox_quick_replies").insert({ title: title.trim().slice(0, 40), body: body.trim().slice(0, 1000) });
  if (error) return { success: false, error: error.message };
  revalidatePath("/admin/inbox");
  return { success: true };
}

export async function deleteQuickReply(id: string): Promise<Result> {
  const { supabase, uid } = await staff();
  if (!uid) return EXPIRED;
  await supabase.from("inbox_quick_replies").delete().eq("id", id);
  revalidatePath("/admin/inbox");
  return { success: true };
}

/** Admin-only: new webhook secret. Returned once, only its SHA-256 is stored. */
export async function generateWebhookSecret(): Promise<Result<{ secret: string }>> {
  const { supabase, uid } = await staff();
  if (!uid) return EXPIRED;
  const secret = randomBytes(32).toString("base64url");
  const hash = createHash("sha256").update(secret).digest("hex");
  const { error } = await supabase.rpc("inbox_set_secret_hash", { p_hash: hash });
  if (error) return { success: false, error: error.message };
  return { success: true, secret };
}

export async function generateVerifyToken(): Promise<string> {
  return randomBytes(18).toString("base64url");
}

const TEST_SAMPLES: { channel: Channel; name: string; handle: string; lines: string[] }[] = [
  { channel: "messenger", name: "Test · Farhana Akter", handle: "", lines: ["Assalamu alaikum, is the Oud Al Layl attar in stock?", "And how long does delivery to Sylhet take?"] },
  { channel: "instagram", name: "Test · Rafi Hasan", handle: "@test.rafi", lines: ["Hi! Do you have the charcoal panjabi in size L?"] },
  { channel: "whatsapp", name: "Test · Nusrat Jahan", handle: "", lines: ["Salam, I ordered yesterday. When will it be shipped?"] },
];

/** Sample conversations so staff can try the inbox before Meta is connected. Marked "Test", never sent to Meta. */
export async function createTestConversations(): Promise<Result> {
  const { supabase, uid } = await staff();
  if (!uid) return EXPIRED;
  const base = Date.now();
  for (const [i, s] of TEST_SAMPLES.entries()) {
    const external = `test-${s.channel}-${base.toString(36)}`;
    const at = new Date(base - (i + 1) * 7 * 60_000).toISOString();
    const { data: conv, error } = await supabase
      .from("inbox_conversations")
      .insert({
        channel: s.channel,
        external_id: s.channel === "whatsapp" ? `test-8801700000${String(base).slice(-3)}` : external,
        contact_name: s.name,
        contact_handle: s.handle || null,
        unread_count: s.lines.length,
        last_message_at: at,
        last_message_preview: s.lines.at(-1)!,
        last_inbound_at: at,
      })
      .select("id")
      .single();
    if (error) return { success: false, error: error.message };
    await supabase.from("inbox_messages").insert(
      s.lines.map((line, j) => ({
        conversation_id: conv.id,
        direction: "in",
        body: line,
        status: "received",
        source: "customer",
        created_at: new Date(Date.parse(at) - (s.lines.length - 1 - j) * 60_000).toISOString(),
      }))
    );
  }
  revalidatePath("/admin/inbox", "layout");
  return { success: true };
}

export async function deleteTestConversations(): Promise<Result<{ count: number }>> {
  const { supabase, uid } = await staff();
  if (!uid) return EXPIRED;
  const { data } = await supabase.from("inbox_conversations").delete().like("external_id", "test-%").select("id");
  revalidatePath("/admin/inbox", "layout");
  return { success: true, count: data?.length ?? 0 };
}
