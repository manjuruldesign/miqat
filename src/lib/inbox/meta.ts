import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Channel } from "@/lib/inbox/types";

const GRAPH = "https://graph.facebook.com/v21.0";

/** Which channels have the credentials they need (values never leave the server). */
export function metaConfig() {
  const env = process.env;
  return {
    appSecret: env.META_APP_SECRET ?? "",
    verifyToken: env.META_VERIFY_TOKEN ?? "",
    ingestSecret: env.INBOX_INGEST_SECRET ?? "",
    pageId: env.META_PAGE_ID ?? "",
    pageToken: env.META_PAGE_ACCESS_TOKEN ?? "",
    igAccountId: env.INSTAGRAM_ACCOUNT_ID ?? "",
    waPhoneId: env.WHATSAPP_PHONE_NUMBER_ID ?? "",
    waToken: env.WHATSAPP_ACCESS_TOKEN ?? "",
  };
}

export function channelStatus() {
  const c = metaConfig();
  const webhook = Boolean(c.appSecret && c.verifyToken && c.ingestSecret);
  return {
    webhook,
    messenger: webhook && Boolean(c.pageId && c.pageToken),
    instagram: webhook && Boolean(c.pageToken && c.igAccountId),
    whatsapp: webhook && Boolean(c.waPhoneId && c.waToken),
    env: {
      META_APP_SECRET: Boolean(c.appSecret),
      META_VERIFY_TOKEN: Boolean(c.verifyToken),
      INBOX_INGEST_SECRET: Boolean(c.ingestSecret),
      META_PAGE_ID: Boolean(c.pageId),
      META_PAGE_ACCESS_TOKEN: Boolean(c.pageToken),
      INSTAGRAM_ACCOUNT_ID: Boolean(c.igAccountId),
      WHATSAPP_PHONE_NUMBER_ID: Boolean(c.waPhoneId),
      WHATSAPP_ACCESS_TOKEN: Boolean(c.waToken),
    },
  };
}

/** Meta signs every webhook body with the app secret (X-Hub-Signature-256). */
export function verifySignature(raw: string, header: string | null, appSecret: string) {
  if (!header?.startsWith("sha256=") || !appSecret) return false;
  const expected = createHmac("sha256", appSecret).update(raw, "utf8").digest("hex");
  const got = header.slice(7);
  if (got.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(got, "hex"), Buffer.from(expected, "hex"));
}

export interface IncomingEvent {
  kind: "message";
  channel: Channel;
  externalId: string;
  direction: "in" | "out";
  body: string;
  attachments: { type: string; url?: string; name?: string }[];
  messageId: string;
  at: string;
  name?: string;
}
export interface StatusEvent {
  kind: "status";
  messageId: string;
  status: "sent" | "delivered" | "read" | "failed";
  error?: string;
}
export interface ReadEvent {
  kind: "read";
  channel: Channel;
  externalId: string;
  until: string;
}

type Json = Record<string, unknown>;
const arr = (v: unknown) => (Array.isArray(v) ? (v as Json[]) : []);

/** Turns a Messenger / Instagram / WhatsApp webhook body into simple events. */
export function parseWebhook(body: Json, ids: { pageId: string; igAccountId: string }): (IncomingEvent | StatusEvent | ReadEvent)[] {
  const out: (IncomingEvent | StatusEvent | ReadEvent)[] = [];
  const object = body.object;

  if (object === "page" || object === "instagram") {
    const channel: Channel = object === "page" ? "messenger" : "instagram";
    const own = new Set([ids.pageId, ids.igAccountId].filter(Boolean));
    for (const entry of arr(body.entry)) {
      for (const ev of arr(entry.messaging)) {
        const sender = (ev.sender as Json | undefined)?.id as string | undefined;
        const recipient = (ev.recipient as Json | undefined)?.id as string | undefined;
        const at = new Date(Number(ev.timestamp) || Date.now()).toISOString();
        const msg = ev.message as Json | undefined;
        if (msg && !msg.is_deleted) {
          const echo = Boolean(msg.is_echo) || (sender ? own.has(sender) : false);
          const customer = echo ? recipient : sender;
          if (!customer || !msg.mid) continue;
          out.push({
            kind: "message",
            channel,
            externalId: customer,
            direction: echo ? "out" : "in",
            body: typeof msg.text === "string" ? msg.text : "",
            attachments: arr(msg.attachments).map((a) => ({ type: String(a.type ?? "file"), url: (a.payload as Json | undefined)?.url as string | undefined })),
            messageId: String(msg.mid),
            at,
          });
        }
        const read = ev.read as Json | undefined;
        if (read && sender) out.push({ kind: "read", channel, externalId: sender, until: read.watermark ? new Date(Number(read.watermark)).toISOString() : at });
        const delivery = ev.delivery as Json | undefined;
        if (delivery) for (const mid of (delivery.mids as string[] | undefined) ?? []) out.push({ kind: "status", messageId: mid, status: "delivered" });
      }
    }
  }

  if (object === "whatsapp_business_account") {
    for (const entry of arr(body.entry)) {
      for (const change of arr(entry.changes)) {
        const value = (change.value ?? {}) as Json;
        const names = new Map(arr(value.contacts).map((c) => [String(c.wa_id), String(((c.profile ?? {}) as Json).name ?? "")]));
        for (const m of arr(value.messages)) {
          const type = String(m.type ?? "text");
          const media = (m[type] ?? {}) as Json;
          const text =
            type === "text"
              ? String(((m.text ?? {}) as Json).body ?? "")
              : type === "button"
                ? String(((m.button ?? {}) as Json).text ?? "")
                : type === "interactive"
                  ? String(((((m.interactive ?? {}) as Json).button_reply ?? ((m.interactive ?? {}) as Json).list_reply ?? {}) as Json).title ?? "")
                  : String(media.caption ?? "");
          out.push({
            kind: "message",
            channel: "whatsapp",
            externalId: String(m.from),
            direction: "in",
            body: text,
            attachments: ["image", "video", "audio", "document", "sticker", "location"].includes(type)
              ? [{ type, name: (media.filename as string | undefined) ?? (type === "location" ? "Shared location" : undefined) }]
              : [],
            messageId: String(m.id),
            at: new Date(Number(m.timestamp) * 1000 || Date.now()).toISOString(),
            name: names.get(String(m.from)) || undefined,
          });
        }
        for (const st of arr(value.statuses)) {
          const s = String(st.status);
          if (["sent", "delivered", "read", "failed"].includes(s))
            out.push({
              kind: "status",
              messageId: String(st.id),
              status: s as StatusEvent["status"],
              error: s === "failed" ? String((arr(st.errors)[0]?.title as string | undefined) ?? "Delivery failed") : undefined,
            });
        }
      }
    }
  }
  return out;
}

/** Name and photo for a Messenger / Instagram user (best effort). */
export async function fetchProfile(channel: Channel, id: string): Promise<{ name?: string; handle?: string; avatar?: string }> {
  const c = metaConfig();
  if (channel === "whatsapp" || !c.pageToken) return {};
  const fields = channel === "messenger" ? "first_name,last_name,profile_pic" : "name,username,profile_pic";
  try {
    const res = await fetch(`${GRAPH}/${encodeURIComponent(id)}?fields=${fields}&access_token=${encodeURIComponent(c.pageToken)}`, { cache: "no-store" });
    if (!res.ok) return {};
    const j = (await res.json()) as Json;
    return {
      name: channel === "messenger" ? [j.first_name, j.last_name].filter(Boolean).join(" ") || undefined : (j.name as string | undefined),
      handle: channel === "instagram" && j.username ? `@${j.username}` : undefined,
      avatar: j.profile_pic as string | undefined,
    };
  } catch {
    return {};
  }
}

export type SendResult = { ok: true; messageId: string } | { ok: false; error: string };

async function post(url: string, token: string, payload: unknown): Promise<SendResult> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const j = (await res.json().catch(() => ({}))) as Json;
    if (!res.ok) return { ok: false, error: String(((j.error ?? {}) as Json).message ?? `Meta returned ${res.status}`) };
    const id = (j.message_id as string | undefined) ?? (arr(j.messages)[0]?.id as string | undefined);
    return id ? { ok: true, messageId: id } : { ok: false, error: "Meta didn't return a message id" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Network error" };
  }
}

export async function sendText(channel: Channel, to: string, text: string): Promise<SendResult> {
  const c = metaConfig();
  if (channel === "whatsapp") {
    if (!c.waPhoneId || !c.waToken) return { ok: false, error: "WhatsApp isn't connected yet." };
    return post(`${GRAPH}/${c.waPhoneId}/messages`, c.waToken, { messaging_product: "whatsapp", to, type: "text", text: { body: text, preview_url: true } });
  }
  if (!c.pageId || !c.pageToken) return { ok: false, error: `${channel === "messenger" ? "Messenger" : "Instagram"} isn't connected yet.` };
  return post(`${GRAPH}/${c.pageId}/messages`, c.pageToken, { recipient: { id: to }, messaging_type: "RESPONSE", message: { text } });
}

/** Approved WhatsApp template (needed after the 24-hour window). */
export async function sendWhatsAppTemplate(to: string, name: string, language: string): Promise<SendResult> {
  const c = metaConfig();
  if (!c.waPhoneId || !c.waToken) return { ok: false, error: "WhatsApp isn't connected yet." };
  return post(`${GRAPH}/${c.waPhoneId}/messages`, c.waToken, {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: { name, language: { code: language } },
  });
}
