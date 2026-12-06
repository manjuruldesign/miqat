import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { fetchProfile, metaConfig, parseWebhook, verifySignature } from "@/lib/inbox/meta";

export const dynamic = "force-dynamic";

/** Meta's one-time webhook verification handshake. */
export function GET(req: NextRequest) {
  const { verifyToken } = metaConfig();
  const p = req.nextUrl.searchParams;
  if (verifyToken && p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === verifyToken) {
    return new NextResponse(p.get("hub.challenge") ?? "", { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

/** Messages, echoes, delivery and read receipts from Messenger, Instagram and WhatsApp. */
export async function POST(req: NextRequest) {
  const cfg = metaConfig();
  if (!cfg.appSecret || !cfg.ingestSecret) return new NextResponse("Inbox not configured", { status: 503 });

  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"), cfg.appSecret)) {
    return new NextResponse("Bad signature", { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return new NextResponse("Bad JSON", { status: 400 });
  }

  const supabase = createPublicClient();
  const events = parseWebhook(body, { pageId: cfg.pageId, igAccountId: cfg.igAccountId });
  const profiles = new Map<string, Awaited<ReturnType<typeof fetchProfile>>>();

  for (const ev of events) {
    if (ev.kind === "message") {
      const key = `${ev.channel}:${ev.externalId}`;
      if (ev.direction === "in" && ev.channel !== "whatsapp" && !profiles.has(key)) profiles.set(key, await fetchProfile(ev.channel, ev.externalId));
      const prof = profiles.get(key) ?? {};
      const { error } = await supabase.rpc("inbox_ingest", {
        p_secret: cfg.ingestSecret,
        p_channel: ev.channel,
        p_external_id: ev.externalId,
        p_direction: ev.direction,
        p_body: ev.body,
        p_attachments: ev.attachments,
        p_external_message_id: ev.messageId,
        p_at: ev.at,
        p_name: ev.name ?? prof.name ?? "",
        p_handle: prof.handle ?? "",
        p_avatar: prof.avatar ?? "",
      });
      if (error) console.error("[inbox] ingest failed", error.message);
    } else if (ev.kind === "status") {
      await supabase.rpc("inbox_status", { p_secret: cfg.ingestSecret, p_external_message_id: ev.messageId, p_status: ev.status, p_error: ev.error });
    } else {
      await supabase.rpc("inbox_mark_read_until", { p_secret: cfg.ingestSecret, p_channel: ev.channel, p_external_id: ev.externalId, p_until: ev.until });
    }
  }
  // Always 200 once verified, so Meta doesn't retry and disable the webhook.
  return NextResponse.json({ ok: true, events: events.length });
}
