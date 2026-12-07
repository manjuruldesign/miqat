"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DateField } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Add } from "@/lib/iconsax";
import { addAccount, recordOpeningBalance, saveFinanceSettings } from "@/lib/finance/actions";
import type { FinanceSettings } from "@/lib/finance/types";

export function AddAccountForm() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [subtype, setSubtype] = React.useState<"bank" | "cash" | "mfs" | "gateway">("bank");
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = React.useTransition();
  return (
    <form
      className="flex flex-col gap-[var(--spacing-lg)]"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await addAccount({ name, subtype });
          if (!r.success) return setMsg({ ok: false, text: r.error });
          setMsg({ ok: true, text: `${name} added.` });
          setName("");
          router.refresh();
        });
      }}
    >
      {msg ? <Alert status={msg.ok ? "success" : "error"} title={msg.text} /> : null}
      <Input label="Account name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="e.g. City Bank current account" required />
      <Select
        label="Type"
        value={subtype}
        onChange={(e) => setSubtype(e.target.value as typeof subtype)}
        options={[
          { value: "bank", label: "Bank account" },
          { value: "mfs", label: "Mobile banking (bKash, Nagad, Rocket)" },
          { value: "cash", label: "Cash" },
          { value: "gateway", label: "Payment gateway" },
        ]}
      />
      <Button type="submit" size="small" disabled={pending || !name.trim()} className="self-start">
        <Add size={18} color="currentColor" />
        {pending ? "Adding…" : "Add account"}
      </Button>
    </form>
  );
}

export function OpeningBalanceForm({ accounts, today }: { accounts: { id: string; name: string }[]; today: string }) {
  const router = useRouter();
  const [accountId, setAccountId] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const [date, setDate] = React.useState(today);
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = React.useTransition();
  return (
    <form
      className="flex flex-col gap-[var(--spacing-lg)]"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await recordOpeningBalance({ accountId, amount: Number(amount), date });
          if (!r.success) return setMsg({ ok: false, text: r.error });
          setMsg({ ok: true, text: "Opening balance posted." });
          setAmount("");
          router.refresh();
        });
      }}
    >
      {msg ? <Alert status={msg.ok ? "success" : "error"} title={msg.text} /> : null}
      <Select label="Account" value={accountId} onChange={(e) => setAccountId(e.target.value)} placeholder="Choose an account" options={accounts.map((a) => ({ value: a.id, label: a.name }))} required />
      <Input label="Balance on that date (৳)" type="number" inputMode="decimal" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
      <DateField label="As of" value={date} onChange={(d) => setDate(d)} max={today} />
      <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
        Use this once per account, for money it held before you started using Finance. To correct it later, reverse the entry from Transactions.
      </p>
      <Button type="submit" size="small" disabled={pending || !accountId || !(Number(amount) > 0)} className="self-start">
        {pending ? "Posting…" : "Post opening balance"}
      </Button>
    </form>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function FinanceSettingsForm({ initial }: { initial: FinanceSettings }) {
  const router = useRouter();
  const [reserve, setReserve] = React.useState(String(initial.minCashReserve || ""));
  const [fy, setFy] = React.useState(String(initial.fiscalYearStartMonth));
  const [cap, setCap] = React.useState(initial.marketingCapPct === null ? "" : String(initial.marketingCapPct));
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = React.useTransition();
  return (
    <form
      className="flex flex-col gap-[var(--spacing-xl)]"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveFinanceSettings({ minCashReserve: Number(reserve || 0), fiscalYearStartMonth: Number(fy), marketingCapPct: cap === "" ? null : Number(cap) });
          setMsg(r.success ? { ok: true, text: "Finance settings saved." } : { ok: false, text: r.error });
          if (r.success) router.refresh();
        });
      }}
    >
      {msg ? <Alert status={msg.ok ? "success" : "error"} title={msg.text} /> : null}
      <div className="grid grid-cols-1 gap-[var(--spacing-xl)] md:grid-cols-2">
        <Input label="Business currency" value="BDT (৳)" disabled hint="All amounts are in Bangladeshi taka." />
        <Input label="Accounting method" value="Accrual, sales on delivery" disabled hint="Cash flow pages show the cash view." />
        <Select
          label="Fiscal year starts in"
          value={fy}
          onChange={(e) => setFy(e.target.value)}
          options={MONTHS.map((m, i) => ({ value: String(i + 1), label: m }))}
          hint="Used by the “This fiscal year” period. Bangladesh's income year runs July to June."
        />
        <Input
          label="Minimum cash reserve (৳)"
          type="number"
          min="0"
          step="1"
          value={reserve}
          onChange={(e) => setReserve(e.target.value)}
          hint="You get a critical alert when available cash drops below this. Leave 0 to turn it off."
        />
        <Input
          label="Marketing limit (% of net sales)"
          type="number"
          min="1"
          max="100"
          step="0.1"
          value={cap}
          onChange={(e) => setCap(e.target.value)}
          optional
          hint="Alert when marketing spend goes above this share of net sales."
        />
      </div>
      <Button type="submit" size="small" disabled={pending} className="self-start">
        {pending ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}
