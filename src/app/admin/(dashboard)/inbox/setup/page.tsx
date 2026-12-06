import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAdminMe } from "@/lib/settings/admin";
import { listQuickReplies } from "@/lib/inbox/queries";
import { channelStatus } from "@/lib/inbox/meta";
import { CHANNEL_INFO, type Channel } from "@/lib/inbox/types";
import { CopyField, QuickRepliesManager, SecretGenerators, TestConversations } from "@/components/admin/inbox/setup-panels";
import { ChannelDot } from "@/components/admin/inbox/inbox-view";
import { cn } from "@/lib/cn";

const CARD = "flex flex-col gap-[var(--spacing-lg)] rounded-[var(--radius-3xl)] bg-[var(--color-bg-primary)] p-[var(--spacing-xl)]";

function Check({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="flex items-center justify-between gap-3 text-[length:var(--text-sm)]">
      <code className="text-[length:var(--text-xs)]">{label}</code>
      <span className={cn("rounded-full px-2 py-0.5 text-[length:var(--text-xs)] font-medium", ok ? "bg-[var(--color-success-100)] text-[var(--color-success-900)]" : "bg-[var(--color-neutral-100)] text-[var(--color-text-secondary)]")}>
        {ok ? "Set" : "Missing"}
      </span>
    </li>
  );
}

export default async function InboxSetupPage() {
  const supabase = await createClient();
  const [me, replies, secretSet, tests] = await Promise.all([
    getAdminMe(),
    listQuickReplies(),
    supabase.rpc("inbox_secret_is_set"),
    supabase.from("inbox_conversations").select("id", { count: "exact", head: true }).like("external_id", "test-%"),
  ]);
  const s = channelStatus();
  const webhookUrl = "https://miqat.bd/api/webhooks/meta";

  const steps: { title: string; body: React.ReactNode }[] = [
    {
      title: "Create the webhook secret and verify token",
      body: (
        <>
          <p>These let Meta&apos;s messages in, and stop anyone else from faking them.</p>
          <SecretGenerators secretSet={Boolean(secretSet.data)} isAdmin={me?.role === "admin"} />
        </>
      ),
    },
    {
      title: "Create a Meta app",
      body: (
        <ol className="list-decimal space-y-1 pl-5">
          <li>Go to developers.facebook.com → My Apps → Create app → type <strong>Business</strong>, linked to MIQAT&apos;s Business portfolio.</li>
          <li>Add the products <strong>Messenger</strong>, <strong>Instagram</strong> (API setup with Facebook login) and <strong>WhatsApp</strong>.</li>
          <li>App settings → Basic: copy the <strong>App secret</strong> → Vercel as <code>META_APP_SECRET</code>.</li>
        </ol>
      ),
    },
    {
      title: "Connect the Facebook Page and Instagram",
      body: (
        <ol className="list-decimal space-y-1 pl-5">
          <li>Messenger → Settings: add the MIQAT Page and generate a Page access token → <code>META_PAGE_ACCESS_TOKEN</code>. Use a long-lived token from a System User so it doesn&apos;t expire.</li>
          <li>Copy the Page ID → <code>META_PAGE_ID</code>.</li>
          <li>Make sure the Instagram professional account is linked to the Page, and allow &ldquo;Access to messages&rdquo; in the Instagram app (Settings → Messages). Copy the Instagram account ID → <code>INSTAGRAM_ACCOUNT_ID</code>.</li>
        </ol>
      ),
    },
    {
      title: "Connect WhatsApp",
      body: (
        <ol className="list-decimal space-y-1 pl-5">
          <li>WhatsApp → API setup: add and verify MIQAT&apos;s business number (it can&apos;t also be used in the WhatsApp Business phone app).</li>
          <li>Copy the Phone number ID → <code>WHATSAPP_PHONE_NUMBER_ID</code>, and a permanent System User token with whatsapp_business_messaging → <code>WHATSAPP_ACCESS_TOKEN</code>.</li>
          <li>Create message templates (e.g. order_update) in WhatsApp Manager for replying after 24 hours.</li>
        </ol>
      ),
    },
    {
      title: "Add the webhook in Meta",
      body: (
        <>
          <p>In each product&apos;s Webhooks settings (Messenger, Instagram, WhatsApp) use:</p>
          <CopyField label="Callback URL" value={webhookUrl} />
          <p>Verify token: the same value you put in <code>META_VERIFY_TOKEN</code>. Subscribe to <strong>messages</strong>, <strong>message_echoes</strong>, <strong>message_deliveries</strong> and <strong>message_reads</strong> (Messenger/Instagram) and <strong>messages</strong> (WhatsApp).</p>
          <p className="text-[var(--color-text-tertiary)]">Add the Vercel variables first and redeploy — Meta checks the URL when you save.</p>
        </>
      ),
    },
    {
      title: "Go live",
      body: (
        <ul className="list-disc space-y-1 pl-5">
          <li>Until Meta approves the app, only people with a role on the app (you, testers) can message through it.</li>
          <li>Complete Business verification, then submit App Review for <code>pages_messaging</code>, <code>instagram_manage_messages</code> and <code>whatsapp_business_messaging</code>. It usually takes a few days.</li>
          <li>Switch the app to Live mode.</li>
        </ul>
      ),
    },
  ];

  return (
    <div className="flex max-w-[960px] flex-col gap-[var(--spacing-xl)]">
      <div>
        <Link href="/admin/inbox" className="text-[length:var(--text-sm)] font-medium text-[var(--color-brand-text)] hover:underline">← Back to inbox</Link>
        <h1 className="mt-1 text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)]">Inbox setup</h1>
        <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">Connect Facebook Messenger, Instagram and WhatsApp so customer messages arrive here.</p>
      </div>

      <section className={CARD}>
        <h2 className="text-[length:var(--text-md)] font-medium">Channels</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(["messenger", "instagram", "whatsapp"] as Channel[]).map((ch) => (
            <div key={ch} className="flex items-center gap-3 rounded-[var(--radius-2xl)] border border-[var(--color-border-default)] p-3">
              <ChannelDot channel={ch} size={28} />
              <div>
                <p className="text-[length:var(--text-sm)] font-medium">{CHANNEL_INFO[ch].label}</p>
                <p className={cn("text-[length:var(--text-xs)] font-medium", s[ch] ? "text-[var(--color-success-800)]" : "text-[var(--color-text-tertiary)]")}>{s[ch] ? "Connected" : "Not connected"}</p>
              </div>
            </div>
          ))}
        </div>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
          {Object.entries(s.env).map(([k, ok]) => (
            <Check key={k} label={k} ok={k === "INBOX_INGEST_SECRET" ? ok && Boolean(secretSet.data) : ok} />
          ))}
        </ul>
        <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
          Add these in Vercel → miqat → Settings → Environment Variables (mark them Sensitive), then redeploy. Tokens never go in the database or this page.
        </p>
      </section>

      <section className={CARD}>
        <h2 className="text-[length:var(--text-md)] font-medium">Steps</h2>
        <ol className="flex flex-col gap-[var(--spacing-xl)]">
          {steps.map((st, i) => (
            <li key={st.title} className="flex gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[length:var(--text-xs)] font-medium text-[var(--color-brand-600)]">{i + 1}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-2 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
                <p className="font-medium text-[var(--color-text-primary)]">{st.title}</p>
                {st.body}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={CARD}>
        <div>
          <h2 className="text-[length:var(--text-md)] font-medium">Try it before connecting</h2>
          <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">Adds three sample chats marked &ldquo;Test&rdquo;. Replies to them stay in the admin and are never sent.</p>
        </div>
        <TestConversations count={tests.count ?? 0} />
      </section>

      <section id="quick-replies" className={CARD}>
        <div>
          <h2 className="text-[length:var(--text-md)] font-medium">Quick replies</h2>
          <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">Saved answers the team can drop into a reply.</p>
        </div>
        <QuickRepliesManager replies={replies} />
      </section>
    </div>
  );
}
