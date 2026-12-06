"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Copy, Trash } from "@/lib/iconsax";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createTestConversations,
  deleteQuickReply,
  deleteTestConversations,
  generateVerifyToken,
  generateWebhookSecret,
  saveQuickReply,
} from "@/lib/inbox/actions";

export function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{label}</span>
      <div className="flex items-center gap-2 rounded-[var(--radius-xl)] bg-[var(--color-bg-secondary)] px-3 py-2">
        <code className="min-w-0 flex-1 truncate text-[length:var(--text-sm)]">{value}</code>
        <button type="button" onClick={() => { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="flex shrink-0 items-center gap-1 text-[length:var(--text-xs)] font-medium text-[var(--color-brand-text)]">
          <Copy size={14} color="currentColor" /> {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

export function SecretGenerators({ secretSet, isAdmin }: { secretSet: boolean; isAdmin: boolean }) {
  const [secret, setSecret] = React.useState<string | null>(null);
  const [token, setToken] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();
  return (
    <div className="flex flex-col gap-3">
      {error && <p role="alert" className="text-[length:var(--text-sm)] text-[var(--color-error-500)]">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="small"
          variant={secretSet ? "secondary" : "primary"}
          disabled={!isAdmin || pending}
          onClick={() =>
            start(async () => {
              setError(null);
              const res = await generateWebhookSecret();
              if (!res.success) setError(res.error);
              else setSecret(res.secret);
            })
          }
        >
          {secretSet ? "Replace webhook secret" : "Generate webhook secret"}
        </Button>
        <Button type="button" size="small" variant="secondary" disabled={pending} onClick={() => start(async () => setToken(await generateVerifyToken()))}>
          Suggest a verify token
        </Button>
      </div>
      {!isAdmin && <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">Only admins can generate the webhook secret.</p>}
      {secret && (
        <div className="flex flex-col gap-1 rounded-[var(--radius-2xl)] border border-[var(--color-warning-300)] bg-[var(--color-warning-50)] p-3">
          <CopyField label="INBOX_INGEST_SECRET — shown once. Paste it into Vercel now." value={secret} />
          <p className="text-[length:var(--text-xs)] text-[var(--color-warning-800)]">Only a fingerprint is stored. If you lose it, generate a new one and update Vercel.</p>
        </div>
      )}
      {token && <CopyField label="META_VERIFY_TOKEN — use the same value in Vercel and in Meta's webhook settings" value={token} />}
    </div>
  );
}

export function TestConversations({ count }: { count: number }) {
  const router = useRouter();
  const [msg, setMsg] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="small" variant="secondary" disabled={pending} onClick={() => start(async () => { const r = await createTestConversations(); setMsg(r.success ? "Added 3 test conversations to the inbox." : r.error); router.refresh(); })}>
          Create test conversations
        </Button>
        {count > 0 && (
          <Button type="button" size="small" variant="tertiary" disabled={pending} onClick={() => start(async () => { const r = await deleteTestConversations(); setMsg(r.success ? `Deleted ${r.count} test conversations.` : r.error); router.refresh(); })}>
            Delete {count} test conversation{count === 1 ? "" : "s"}
          </Button>
        )}
      </div>
      {msg && <p role="status" className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">{msg}</p>}
    </div>
  );
}

export function QuickRepliesManager({ replies }: { replies: { id: string; title: string; body: string }[] }) {
  const router = useRouter();
  const [form, setForm] = React.useState({ title: "", body: "" });
  const [error, setError] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {replies.map((r) => (
          <li key={r.id} className="flex items-start justify-between gap-3 rounded-[var(--radius-2xl)] border border-[var(--color-border-default)] p-3">
            <div>
              <p className="text-[length:var(--text-sm)] font-medium">{r.title}</p>
              <p className="text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">{r.body}</p>
            </div>
            <button type="button" aria-label={`Delete ${r.title}`} disabled={pending} onClick={() => start(async () => { await deleteQuickReply(r.id); router.refresh(); })} className="text-[var(--color-error-500)]">
              <Trash size={16} color="currentColor" />
            </button>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="text-[length:var(--text-sm)] text-[var(--color-error-500)]">{error}</p>}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[200px_1fr_auto] sm:items-end">
        <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={40} />
        <Textarea label="Message" rows={1} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} maxLength={1000} />
        <Button type="button" size="small" disabled={pending || !form.title.trim() || !form.body.trim()} onClick={() => start(async () => { setError(null); const r = await saveQuickReply(form.title, form.body); if (!r.success) setError(r.error); else { setForm({ title: "", body: "" }); router.refresh(); } })}>
          Add
        </Button>
      </div>
    </div>
  );
}
