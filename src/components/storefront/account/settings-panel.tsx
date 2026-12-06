"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button, FieldLabel, Modal, TextInput, Toggle, usePersistentState, useToast } from "./ui";
import { DEFAULT_PREFS, parsePrefs, SETTINGS_KEY, type Prefs } from "./settings-prefs";

function sinceLabel(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days < 1) return "Last changed today";
  if (days < 30) return `Last changed ${days} ${days === 1 ? "day" : "days"} ago`;
  const months = Math.floor(days / 30);
  return `Last changed ${months} ${months === 1 ? "month" : "months"} ago`;
}

const NOTIFICATIONS: { key: keyof Omit<Prefs, "language">; title: string; body: string }[] = [
  { key: "orderUpdates", title: "Order updates", body: "Confirmation call, dispatch and delivery — by SMS" },
  { key: "whatsapp", title: "WhatsApp messages", body: "Delivery reminders and support replies on WhatsApp" },
  { key: "restocks", title: "New edits & restocks", body: "Be first to know when seasonal collections drop" },
  { key: "offers", title: "Offers & points reminders", body: "Occasional offers and when your points are about to expire" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-2 rounded-[20px] border border-[#e1e4ea] px-6 pb-3 pt-6">
      <h2 className="text-lg font-medium leading-7 tracking-[-0.1px] text-[#181b25]">{title}</h2>
      {children}
    </section>
  );
}

function Row({ title, body, first, children }: { title: string; body: string; first?: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex w-full items-center justify-between gap-4 py-4 ${first ? "" : "border-t border-[#f2f5f8]"}`}>
      <div className="flex min-w-0 flex-col gap-0.5 tracking-[-0.1px]">
        <p className="text-base font-medium leading-6 text-[#181b25]">{title}</p>
        <p className="text-sm leading-5 text-[#717784]">{body}</p>
      </div>
      {children}
    </div>
  );
}

export function SettingsPanel({
  signedIn,
  phone,
  serverPrefs,
  passwordChangedAt,
}: {
  signedIn: boolean;
  phone: string | null;
  serverPrefs: unknown;
  passwordChangedAt: string | null;
}) {
  const toast = useToast();
  const router = useRouter();
  const [prefs, setPrefs] = usePersistentState<Prefs>(SETTINGS_KEY, DEFAULT_PREFS);
  const [dialog, setDialog] = useState<null | "password" | "devices" | "delete">(null);
  const [changedAt, setChangedAt] = useState(passwordChangedAt);

  // Signed-in customers: the account copy of their choices wins over this browser's copy.
  useEffect(() => {
    const saved = parsePrefs(serverPrefs);
    if (!signedIn || !saved) return;
    const t = setTimeout(() => setPrefs(saved), 0);
    return () => clearTimeout(t);
  }, [signedIn, serverPrefs, setPrefs]);

  async function save(next: Prefs, message: string) {
    setPrefs(next);
    if (!signedIn) {
      toast(message);
      return;
    }
    const { error } = await createClient().auth.updateUser({ data: { notification_prefs: next } });
    toast(error ? "Saved on this device — couldn’t sync to your account" : message);
  }

  function setLanguage(language: Prefs["language"]) {
    if (language === prefs.language) return;
    save(
      { ...prefs, language },
      language === "bn" ? "Saved — we’ll switch you to বাংলা when the Bangla site launches" : "Language set to English"
    );
  }

  return (
    <>
      <Section title="Language & region">
        <Row first title="Site language" body="Product names and prices stay the same in both.">
          <div role="radiogroup" aria-label="Site language" className="flex shrink-0 gap-1 rounded-full bg-[#f5f7fa] p-1">
            {(
              [
                ["en", "English"],
                ["bn", "বাংলা"],
              ] as const
            ).map(([value, label]) => {
              const active = prefs.language === value;
              return (
                <button
                  key={value}
                  role="radio"
                  aria-checked={active}
                  onClick={() => setLanguage(value)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium leading-5 tracking-[-0.1px] transition-all ${
                    active ? "bg-white text-[#181b25] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]" : "text-[#525866] hover:text-[#181b25]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </Row>
      </Section>

      <Section title="Notifications">
        {NOTIFICATIONS.map((n, i) => (
          <Row key={n.key} first={i === 0} title={n.title} body={n.body}>
            <Toggle
              label={n.title}
              checked={prefs[n.key]}
              onChange={(v) => save({ ...prefs, [n.key]: v }, `${n.title} ${v ? "on" : "off"}`)}
            />
          </Row>
        ))}
      </Section>

      <Section title="Login & security">
        <Row
          first
          title="Phone number"
          body={phone ? `+880 ${phone} · we call this number to confirm orders` : "Add a number so we can confirm your orders"}
        >
          <Button onClick={() => router.push("/account")}>{phone ? "Change" : "Add"}</Button>
        </Row>
        <Row title="Password" body={changedAt ? sinceLabel(changedAt) : "Use at least 8 characters you don’t use elsewhere"}>
          <Button onClick={() => (signedIn ? setDialog("password") : router.push("/forgot-password"))}>Update</Button>
        </Row>
        <Row title="Logged-in devices" body="This browser, plus any others you’ve signed in on">
          <Button onClick={() => setDialog("devices")}>Manage</Button>
        </Row>
      </Section>

      <section className="flex w-full flex-col items-start justify-between gap-4 rounded-[20px] border border-[#f8c09f] px-6 py-5 md:flex-row md:items-center">
        <div className="flex flex-1 flex-col gap-0.5 tracking-[-0.1px]">
          <p className="text-base font-medium leading-6 text-[#710610]">Delete account</p>
          <p className="text-sm leading-5 text-[#717784]">
            Removes your profile, addresses and unused points. Orders stay on record for returns.
          </p>
        </div>
        <Button variant="danger" onClick={() => setDialog("delete")}>
          Delete account
        </Button>
      </section>

      <PasswordDialog
        open={dialog === "password"}
        onClose={() => setDialog(null)}
        onChanged={(iso) => {
          setChangedAt(iso);
          setDialog(null);
          toast("Password updated");
        }}
      />

      <Modal open={dialog === "devices"} onClose={() => setDialog(null)} labelledBy="devices-title">
        <div className="flex flex-col gap-5 p-8">
          <h2 id="devices-title" className="text-2xl font-medium leading-8 text-[#181b25]">
            Logged-in devices
          </h2>
          <div className="flex flex-col rounded-2xl bg-[#f5f7fa] px-5">
            <div className="flex items-center justify-between py-4 text-sm">
              <span className="font-medium text-[#181b25]">This browser</span>
              <span className="rounded-full bg-[#ebf8cc] px-2 py-0.5 text-xs font-medium text-[#1d4b03]">Current</span>
            </div>
          </div>
          <p className="text-sm leading-5 text-[#525866]">
            Lost a phone or used a shared computer? Log out everywhere else — you’ll stay signed in here.
          </p>
          <div className="flex gap-3">
            <Button size="md" block onClick={() => setDialog(null)}>
              Done
            </Button>
            <Button
              size="md"
              variant="primary"
              block
              disabled={!signedIn}
              onClick={async () => {
                const { error } = await createClient().auth.signOut({ scope: "others" });
                setDialog(null);
                toast(error ? "Couldn’t log out other devices — please try again" : "Logged out of all other devices");
              }}
            >
              Log out other devices
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={dialog === "delete"} onClose={() => setDialog(null)} labelledBy="delete-title">
        <div className="flex flex-col gap-5 p-8">
          <h2 id="delete-title" className="pr-8 text-2xl font-medium leading-8 text-[#181b25]">
            Delete your MIQAT account?
          </h2>
          <p className="text-base leading-6 text-[#525866]">
            This removes your profile, saved addresses and your unused points. Orders stay on record so returns still
            work. Our support team handles deletions so nothing is removed by mistake.
          </p>
          <div className="flex gap-3">
            <Button size="md" block onClick={() => setDialog(null)}>
              Keep my account
            </Button>
            <a
              href="mailto:hellomiqat@gmail.com?subject=Delete%20my%20MIQAT%20account"
              className="flex h-14 whitespace-nowrap flex-1 items-center justify-center rounded-full bg-[#c42c15] px-4 text-base font-medium text-white hover:bg-[#a92410]"
            >
              Email support
            </a>
          </div>
        </div>
      </Modal>
    </>
  );
}

function PasswordDialog({
  open,
  onClose,
  onChanged,
}: {
  open: boolean;
  onClose: () => void;
  onChanged: (iso: string) => void;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function close() {
    setPassword("");
    setConfirm("");
    setError(null);
    onClose();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The two passwords don’t match.");
    setBusy(true);
    const iso = new Date().toISOString();
    const { error: err } = await createClient().auth.updateUser({ password, data: { password_changed_at: iso } });
    setBusy(false);
    if (err) return setError(err.message);
    setPassword("");
    setConfirm("");
    setError(null);
    onChanged(iso);
  }

  return (
    <Modal open={open} onClose={close} labelledBy="password-title">
      <form onSubmit={submit} className="flex flex-col gap-5 p-8">
        <h2 id="password-title" className="pr-8 text-2xl font-medium leading-8 text-[#181b25]">
          Update password
        </h2>
        <div className="flex flex-col gap-1.5">
          <FieldLabel>New password</FieldLabel>
          <TextInput
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <FieldLabel>Confirm new password</FieldLabel>
          <TextInput
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        {error && <p className="text-sm leading-5 text-[#c42c15]">{error}</p>}
        <div className="flex gap-3">
          <Button size="md" block onClick={close}>
            Cancel
          </Button>
          <Button size="md" variant="primary" block type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save password"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
