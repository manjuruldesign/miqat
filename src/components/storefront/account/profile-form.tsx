"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Award } from "@/lib/iconsax";
import { DEMO_PROFILE, type AccountProfile } from "@/lib/storefront/account";
import { Button, FieldLabel, SelectInput, TextInput, usePersistentState, useToast } from "./ui";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
const YEARS = Array.from({ length: 80 }, (_, i) => String(2012 - i));

type Details = { gender: string; birthDay: string; birthMonth: string; birthYear: string } | null;

export function ProfileForm({
  signedIn,
  name,
  email,
  phone,
  details,
}: {
  signedIn: boolean;
  name: string;
  email: string;
  phone: string | null;
  details: Details;
}) {
  const toast = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  // Signed in: the account is the source of truth. Guests: the demo profile kept on this browser.
  const accountProfile: AccountProfile = {
    fullName: name,
    email,
    phone: phone ?? "",
    gender: details?.gender || "Prefer not to say",
    birthDay: details?.birthDay || "1",
    birthMonth: details?.birthMonth || "January",
    birthYear: details?.birthYear || "1995",
  };
  const [guestSaved, setGuestSaved] = usePersistentState<AccountProfile>("miqat.profile.v1", {
    ...DEMO_PROFILE,
    fullName: name,
    email,
  });
  const [accountSaved, setAccountSaved] = useState(accountProfile);
  const saved = signedIn ? accountSaved : guestSaved;
  const setSaved = signedIn ? setAccountSaved : setGuestSaved;
  // null = no unsaved edits; the form shows the saved profile.
  const [edits, setEdits] = useState<AccountProfile | null>(null);
  const draft = edits ?? saved;
  const setDraft = (fn: (d: AccountProfile) => AccountProfile) => setEdits(fn(draft));

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = (key: keyof AccountProfile) => (v: string) => setDraft((d) => ({ ...d, [key]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const fullName = draft.fullName.trim().replace(/\s+/g, " ");
    if (!fullName) {
      toast("Please add your full name");
      return;
    }
    const next = { ...draft, fullName, phone: draft.phone.trim() };
    if (!signedIn) {
      setSaved(next);
      setEdits(null);
      toast("Your details are saved");
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.updateUser({
      data: {
        full_name: next.fullName,
        phone: next.phone ? `+880 ${next.phone}` : null,
        profile: { gender: next.gender, birthDay: next.birthDay, birthMonth: next.birthMonth, birthYear: next.birthYear },
      },
    });
    if (!error && data.user) {
      await supabase
        .from("customers")
        .upsert({ id: data.user.id, full_name: next.fullName, phone: next.phone ? `+880 ${next.phone}` : null, email: data.user.email });
    }
    setBusy(false);
    if (error) {
      toast("Couldn’t save your details — please try again");
      return;
    }
    setSaved(next);
    setEdits(null);
    toast("Your details are saved");
    // Re-render the server parts (sidebar, banner greeting, navbar menu) with the new name.
    router.refresh();
  }

  return (
    <form onSubmit={save} className="flex w-full flex-col gap-5 rounded-[20px] border border-[#e1e4ea] p-6">
      <h2 className="text-lg font-medium leading-7 tracking-[-0.1px] text-[#181b25]">Personal details</h2>

      <div className="grid w-full gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <FieldLabel>Full name</FieldLabel>
          <TextInput value={draft.fullName} onChange={(e) => set("fullName")(e.target.value)} autoComplete="name" />
        </label>
        <label className="flex flex-col gap-1.5">
          <FieldLabel>Phone number</FieldLabel>
          <div className="flex w-full items-center gap-2.5 rounded-xl border border-[#e1e4ea] px-4 py-3 transition-[border-color,box-shadow] focus-within:border-[#89122e] focus-within:shadow-[0_0_0_3px_#fdf1f4]">
            <span className="text-base font-medium leading-6 tracking-[-0.1px] text-[#181b25]">+880</span>
            <span aria-hidden className="h-5 w-px bg-[#e1e4ea]" />
            <input
              value={draft.phone}
              onChange={(e) => set("phone")(e.target.value)}
              inputMode="tel"
              placeholder="1XXX-XXXXXX"
              autoComplete="tel-national"
              className="min-w-0 flex-1 bg-transparent text-base leading-6 tracking-[-0.1px] text-[#181b25] outline-none"
            />
          </div>
        </label>
        <label className="flex flex-col gap-1.5">
          <FieldLabel>Email</FieldLabel>
          <TextInput
            type="email"
            value={draft.email}
            onChange={(e) => set("email")(e.target.value)}
            autoComplete="email"
            readOnly={signedIn}
            title={signedIn ? "This is the email you sign in with" : undefined}
            className={signedIn ? "cursor-default text-[#717784]" : undefined}
          />
        </label>
        <div className="flex flex-col gap-1.5">
          <FieldLabel>Gender</FieldLabel>
          <SelectInput ariaLabel="Gender" value={draft.gender} onChange={set("gender")} options={["Female", "Male", "Prefer not to say"]} />
        </div>
      </div>

      <div className="flex w-full flex-col gap-1.5">
        <FieldLabel>Date of birth</FieldLabel>
        <div className="grid w-full grid-cols-3 gap-3">
          <SelectInput ariaLabel="Day" value={draft.birthDay} onChange={set("birthDay")} options={DAYS} />
          <SelectInput ariaLabel="Month" value={draft.birthMonth} onChange={set("birthMonth")} options={MONTHS} />
          <SelectInput ariaLabel="Year" value={draft.birthYear} onChange={set("birthYear")} options={YEARS} />
        </div>
        <p className="flex items-center gap-1.5 text-xs font-medium leading-4 tracking-[-0.1px] text-[#750d2e]">
          <Award size={14} variant="Linear" />
          We’ll add 100 birthday points on your day.
        </p>
      </div>

      <div className="flex w-full justify-end gap-3 border-t border-[#f2f5f8] pt-5">
        <Button size="md" onClick={() => setEdits(null)} disabled={!dirty}>
          Cancel
        </Button>
        <Button size="md" variant="primary" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
