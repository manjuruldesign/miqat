"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DEMO_PROFILE } from "@/lib/storefront/account";
import { Button, Modal, Toggle, usePersistentState, useToast } from "./ui";

type Prefs = {
  language: "en" | "bn";
  orderUpdates: boolean;
  whatsapp: boolean;
  restocks: boolean;
  offers: boolean;
};

const DEFAULT_PREFS: Prefs = { language: "en", orderUpdates: true, whatsapp: true, restocks: true, offers: false };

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

export function SettingsPanel() {
  const toast = useToast();
  const router = useRouter();
  const [prefs, setPrefs] = usePersistentState<Prefs>("miqat.settings.v1", DEFAULT_PREFS);
  const [devices, setDevices] = useState(["iPhone 13", "Chrome on MacBook"]);
  const [dialog, setDialog] = useState<null | "phone" | "devices" | "delete">(null);

  function setLanguage(language: Prefs["language"]) {
    if (language === prefs.language) return;
    setPrefs({ ...prefs, language });
    toast(language === "bn" ? "ভাষা পছন্দ সংরক্ষিত হয়েছে" : "Language set to English");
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
              onChange={(v) => {
                setPrefs({ ...prefs, [n.key]: v });
                toast(`${n.title} ${v ? "on" : "off"}`);
              }}
            />
          </Row>
        ))}
      </Section>

      <Section title="Login & security">
        <Row first title="Phone number" body={`+880 ${DEMO_PROFILE.phone} · used to log in with OTP`}>
          <Button onClick={() => setDialog("phone")}>Change</Button>
        </Row>
        <Row title="Password" body="Last changed 3 months ago">
          <Button onClick={() => router.push("/forgot-password")}>Update</Button>
        </Row>
        <Row title="Logged-in devices" body={devices.length ? devices.join(" · ") : "Only this device"}>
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

      <Modal open={dialog === "phone"} onClose={() => setDialog(null)} labelledBy="phone-title">
        <div className="flex flex-col gap-5 p-8">
          <h2 id="phone-title" className="pr-8 text-2xl font-medium leading-8 text-[#181b25]">
            Change phone number
          </h2>
          <p className="text-base leading-6 text-[#525866]">
            Your phone number is how you log in, so we change it with you over a quick call to keep your account and
            points safe.
          </p>
          <div className="flex gap-3">
            <Button size="md" block onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Link
              href="/account/help"
              className="flex flex-1 items-center justify-center rounded-full bg-[#89122e] px-4 py-3 text-base font-medium text-white hover:bg-[#750d2e]"
            >
              Contact support
            </Link>
          </div>
        </div>
      </Modal>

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
            {devices.map((d) => (
              <div key={d} className="flex items-center justify-between border-t border-[#e1e4ea] py-4 text-sm">
                <span className="text-[#181b25]">{d}</span>
                <button
                  className="font-medium text-[#710610] hover:underline"
                  onClick={() => {
                    setDevices((list) => list.filter((x) => x !== d));
                    toast(`Logged out of ${d}`);
                  }}
                >
                  Log out
                </button>
              </div>
            ))}
          </div>
          <Button size="md" onClick={() => setDialog(null)}>
            Done
          </Button>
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
              className="flex flex-1 items-center justify-center rounded-full bg-[#c42c15] px-4 py-3 text-base font-medium text-white hover:bg-[#a92410]"
            >
              Email support
            </a>
          </div>
        </div>
      </Modal>
    </>
  );
}
