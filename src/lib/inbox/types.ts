/** Inbox types and helpers, safe for client components. */

export type Channel = "messenger" | "instagram" | "whatsapp";
export type ConvStatus = "open" | "pending" | "closed";

export const CHANNEL_INFO: Record<Channel, { label: string; short: string; color: string }> = {
  messenger: { label: "Facebook Messenger", short: "Messenger", color: "#0866ff" },
  instagram: { label: "Instagram DM", short: "Instagram", color: "#d62976" },
  whatsapp: { label: "WhatsApp", short: "WhatsApp", color: "#25d366" },
};

/** Meta lets a business reply freely for 24h after the customer's last message. */
export const REPLY_WINDOW_MS = 24 * 60 * 60 * 1000;

export function replyWindow(lastInboundAt: string | null, now: number) {
  if (!lastInboundAt) return { open: false, msLeft: 0 };
  const left = Date.parse(lastInboundAt) + REPLY_WINDOW_MS - now;
  return { open: left > 0, msLeft: Math.max(0, left) };
}

export interface ConversationRow {
  id: string;
  channel: Channel;
  external_id: string;
  customer_id: string | null;
  customer_name: string | null;
  contact_name: string | null;
  contact_handle: string | null;
  avatar_url: string | null;
  status: ConvStatus;
  assigned_to: string | null;
  assigned_name: string | null;
  unread_count: number;
  last_message_at: string | null;
  last_message_preview: string | null;
  last_inbound_at: string | null;
}

export interface MessageRow {
  id: string;
  direction: "in" | "out";
  body: string | null;
  attachments: { type: string; url?: string; name?: string }[];
  status: "received" | "sending" | "sent" | "delivered" | "read" | "failed";
  error: string | null;
  sent_by_name: string | null;
  source: "admin" | "customer" | "meta_app";
  created_at: string;
}

export const displayName = (c: Pick<ConversationRow, "customer_name" | "contact_name" | "contact_handle" | "external_id" | "channel">) =>
  c.customer_name || c.contact_name || c.contact_handle || (c.channel === "whatsapp" ? `+${c.external_id}` : "Unknown contact");
