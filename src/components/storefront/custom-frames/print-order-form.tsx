"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { StorePhone, useDeliveryRules } from "@/components/storefront/store-config";
import { Add, MessageText, Minus, Money, TickCircle } from "@/lib/iconsax";
import {
  MAX_FRAME_NAMES,
  MAX_NAME_LENGTH,
  MAX_NIKAHNAMA_COPIES,
  NIKAHNAMA_FIELDS,
  PRINT_KINDS,
  parseNames,
  type NikahnamaKey,
  type PrintKind,
} from "@/lib/storefront/custom-frames-shared";
import { placePrintOrder } from "@/lib/storefront/place-print-order";

const bdt = (n: number) => `৳${n.toLocaleString("en-US")}`;

type Errors = Partial<Record<"names" | NikahnamaKey | "name" | "phone" | "address" | "form", string>>;
type Placed = { number: string; count: number; total: number; phone: string };

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-[24px] border border-[#e1e4ea] bg-white p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex size-7 items-center justify-center rounded-full bg-[#fdf1f4] text-sm font-medium text-[#750d2e]">{n}</span>
        <h2 className="text-lg font-medium leading-7 tracking-[-0.1px] text-[#181b25]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

const EMPTY_COUPLE = Object.fromEntries(NIKAHNAMA_FIELDS.map((f) => [f.key, ""])) as Record<NikahnamaKey, string>;

/**
 * What to print and where to deliver, for one design. Frames take a names list (one frame
 * per name); a nikahnama takes the couple's details and a number of copies. Cash on
 * delivery; the owner sends a WhatsApp preview before printing.
 */
export function PrintOrderForm({ kind, design }: { kind: PrintKind; design: { slug: string; name: string; price: number } }) {
  const { path, unit } = PRINT_KINDS[kind];
  const isFrame = kind === "frame";
  const rules = useDeliveryRules();
  const [pending, startTransition] = useTransition();
  const [placed, setPlaced] = useState<Placed | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [form, setForm] = useState({
    names: "",
    institution: "",
    year: "",
    instructions: "",
    name: "",
    phone: "",
    email: "",
    address: "",
  });
  const [couple, setCouple] = useState(EMPTY_COUPLE);
  const [copies, setCopies] = useState(1);
  const [zonePick, setZone] = useState<string>(rules.zones[0]?.key ?? "inside");
  const zone = rules.validZone(zonePick);

  const names = parseNames(form.names);
  const count = isFrame ? names.length : copies;
  const subtotal = count * design.price;
  const fee = count ? rules.fee(zone, subtotal) : 0;
  const total = subtotal + fee;
  const codOff = rules.payments.cod?.enabled === false;

  const set = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (k in errors || errors.form) setErrors((e) => ({ ...e, [k]: undefined, form: undefined }));
  };

  const setPart = (k: NikahnamaKey) => (v: string) => {
    setCouple((c) => ({ ...c, [k]: v }));
    if (errors[k] || errors.form) setErrors((e) => ({ ...e, [k]: undefined, form: undefined }));
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (isFrame) {
      if (count === 0) next.names = "Add at least one name";
      else if (count > MAX_FRAME_NAMES) next.names = `You can add up to ${MAX_FRAME_NAMES} names per order`;
      else if (names.some((n) => n.length > MAX_NAME_LENGTH)) next.names = `Keep each name within ${MAX_NAME_LENGTH} characters`;
    } else {
      for (const f of NIKAHNAMA_FIELDS) if (f.required && !couple[f.key].trim()) next[f.key] = `Enter ${f.label.toLowerCase()}`;
    }
    if (!form.name.trim()) next.name = "Enter your name";
    if (form.phone.replace(/\D/g, "").length < 10) next.phone = "Enter a valid phone number";
    if (!form.address.trim()) next.address = "Enter house, road, area and district";
    setErrors(next);
    const order: (keyof Errors)[] = [...(isFrame ? ["names" as const] : NIKAHNAMA_FIELDS.map((f) => f.key)), "name", "phone", "address"];
    const first = order.find((k) => next[k]);
    if (first) {
      document.getElementById(`fo-${first}`)?.focus();
      return;
    }
    startTransition(async () => {
      const details = isFrame
        ? { institution: form.institution.trim(), year: form.year.trim() }
        : Object.fromEntries(NIKAHNAMA_FIELDS.map((f) => [f.key, couple[f.key].trim()]));
      const res = await placePrintOrder({
        kind,
        design: design.slug,
        names: isFrame ? names : [],
        details,
        copies,
        instructions: form.instructions.trim(),
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        zone,
      });
      if (!res.ok) {
        setErrors({ form: res.error });
        return;
      }
      setPlaced({
        number: res.number,
        count,
        total: res.total,
        phone: form.phone.trim(),
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (placed) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-[24px] border border-[#e1e4ea] bg-white p-6">
        <span className="flex size-12 items-center justify-center rounded-full bg-[#fdf1f4] text-[#89122e]">
          <TickCircle size={28} variant="Bold" />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-medium leading-[30px] text-[#181b25]">Order received, JazakAllahu khairan</h2>
          <p className="text-sm leading-6 text-[#525866]">
            Order number <span className="font-medium text-[#181b25]">{placed.number}</span> · {placed.count} {unit} · Total{" "}
            <span className="font-medium text-[#d54033]">{bdt(placed.total)}</span>
          </p>
        </div>
        <p className="text-sm leading-6 text-[#525866]">
          We'll soon send a preview {isFrame ? "with the names" : "with your details"} to WhatsApp on {placed.phone}. We print only once you
          say it looks right. Any questions? Call us: <StorePhone className="font-medium text-[#89122e]" />
        </p>
        <Link
          href={path}
          className="inline-flex h-12 items-center rounded-full border border-[#e1e4ea] px-5 text-sm font-medium text-[#181b25] hover:border-[#89122e] hover:text-[#89122e]"
        >
          See more designs
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {isFrame ? (
        <>
          <Section n={1} title="Names and text">
            <Textarea
              id="fo-names"
              label="Names"
              rows={6}
              value={form.names}
              onChange={(e) => set("names")(e.target.value)}
              placeholder={"One name per line\nFor example:\nJannatul Mawa\nFatima Akter"}
              error={errors.names}
              hint="One name per line, one frame per name. Write them in Arabic, Bangla or English, exactly as they should be printed."
            />
            <p className="-mt-1 text-sm font-medium leading-5 text-[#181b25]" aria-live="polite">
              {count > 0 ? `${count} ${count === 1 ? "name" : "names"} = ${count} ${count === 1 ? "frame" : "frames"}` : "No names yet"}
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="fo-institution"
                label="Institution name"
                optional
                value={form.institution}
                onChange={(e) => set("institution")(e.target.value)}
                placeholder="Madrasa or institution name"
                maxLength={150}
              />
              <Input
                id="fo-year"
                label="Year or batch"
                optional
                value={form.year}
                onChange={(e) => set("year")(e.target.value)}
                placeholder="e.g. 2027 or 1448 AH"
                maxLength={40}
              />
            </div>
            <Textarea
              id="fo-instructions"
              label="Special instructions (optional)"
              rows={3}
              value={form.instructions}
              onChange={(e) => set("instructions")(e.target.value)}
              placeholder="e.g. a title before each name, the class name, or any other text"
              maxLength={500}
            />
          </Section>
        </>
      ) : (
        <>
          <Section n={1} title="The couple's details">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {NIKAHNAMA_FIELDS.map((f) => (
                <Input
                  key={f.key}
                  id={`fo-${f.key}`}
                  label={f.label}
                  optional={!f.required}
                  value={couple[f.key]}
                  onChange={(e) => setPart(f.key)(e.target.value)}
                  placeholder={f.placeholder}
                  error={errors[f.key]}
                  maxLength={150}
                />
              ))}
            </div>
            <p className="-mt-1 text-xs leading-4 text-[#717784]">Write everything exactly as it should be printed: Bangla, Arabic or English.</p>
            <div className="flex items-center justify-between gap-4 rounded-[20px] border border-[#e1e4ea] px-4 py-3">
              <span className="flex flex-col">
                <span className="text-sm font-medium leading-5 text-[#181b25]">Number of copies</span>
                <span className="text-xs leading-4 text-[#717784]">e.g. 2, one for each family</span>
              </span>
              <span className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="One copy less"
                  disabled={copies <= 1}
                  onClick={() => setCopies((c) => Math.max(1, c - 1))}
                  className="flex size-12 items-center justify-center rounded-full border border-[#e1e4ea] text-[#181b25] hover:border-[#89122e] disabled:opacity-40"
                >
                  <Minus size={18} variant="Linear" />
                </button>
                <span className="w-6 text-center text-base font-medium text-[#181b25]" aria-live="polite">
                  {copies}
                </span>
                <button
                  type="button"
                  aria-label="One copy more"
                  disabled={copies >= MAX_NIKAHNAMA_COPIES}
                  onClick={() => setCopies((c) => Math.min(MAX_NIKAHNAMA_COPIES, c + 1))}
                  className="flex size-12 items-center justify-center rounded-full border border-[#e1e4ea] text-[#181b25] hover:border-[#89122e] disabled:opacity-40"
                >
                  <Add size={18} variant="Linear" />
                </button>
              </span>
            </div>
            <Textarea
              id="fo-instructions"
              label="Special instructions (optional)"
              rows={3}
              value={form.instructions}
              onChange={(e) => set("instructions")(e.target.value)}
              placeholder="e.g. witnesses' or wakil's names, an ayah or dua, or any other text"
              maxLength={500}
            />
          </Section>
        </>
      )}

      <Section n={2} title="Delivery details">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="fo-name"
            label="Your name"
            value={form.name}
            onChange={(e) => set("name")(e.target.value)}
            autoComplete="name"
            placeholder="Your full name"
            error={errors.name}
          />
          <Input
            id="fo-phone"
            label="Phone number (WhatsApp)"
            phone
            value={form.phone}
            onChange={(e) => set("phone")(e.target.value)}
            placeholder="1XXX-XXXXXX"
            error={errors.phone}
            hint={errors.phone ? undefined : "We'll send the preview to this number"}
          />
        </div>
        <Input
          id="fo-email"
          label="Email"
          optional
          type="email"
          value={form.email}
          onChange={(e) => set("email")(e.target.value)}
          autoComplete="email"
          placeholder="name@example.com"
        />
        <Textarea
          id="fo-address"
          label="Full address"
          rows={3}
          value={form.address}
          onChange={(e) => set("address")(e.target.value)}
          autoComplete="street-address"
          placeholder="House, road, area and district"
          error={errors.address}
        />
        {rules.zones.length > 1 && (
          <div role="radiogroup" aria-label="Delivery area" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {rules.zones.map((z) => {
              const active = zone === z.key;
              return (
                <button
                  key={z.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setZone(z.key)}
                  className={`flex items-center justify-between rounded-[20px] px-4 py-4 text-left text-sm ${
                    active ? "border-[1.5px] border-[#89122e] bg-[#fdf1f4]" : "border border-[#e1e4ea] hover:bg-[#f9f9fb]"
                  }`}
                >
                  <span className="font-medium text-[#181b25]">{z.label}</span>
                  <span className="text-[#525866]">{bdt(rules.fee(z.key, subtotal))}</span>
                </button>
              );
            })}
          </div>
        )}
      </Section>

      <section aria-label="Order summary" className="flex flex-col gap-3 rounded-[24px] bg-[#f9f9f9] p-5 sm:p-6">
        <dl className="flex flex-col gap-2 text-sm leading-5">
          <div className="flex justify-between gap-3">
            <dt className="text-[#525866]">
              {design.name} · {count} {unit} × {bdt(design.price)}
            </dt>
            <dd className="font-medium text-[#181b25]">{bdt(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[#525866]">Delivery{rules.flat ? "" : ` (${rules.zoneFor(zone).label})`}</dt>
            <dd className="font-medium text-[#181b25]">{count ? (fee === 0 ? "Free" : bdt(fee)) : "-"}</dd>
          </div>
          <div className="mt-1 flex justify-between gap-3 border-t border-[#e1e4ea] pt-3 text-base">
            <dt className="font-medium text-[#181b25]">Total</dt>
            <dd className="font-medium text-[#d54033]">{bdt(total)}</dd>
          </div>
        </dl>
        <ul className="flex flex-col gap-2 text-sm leading-5 text-[#525866]">
          <li className="flex items-start gap-2">
            <MessageText size={18} variant="Linear" className="mt-0.5 shrink-0 text-[#89122e]" />
            We send a preview on WhatsApp first and print only once you approve.
          </li>
          <li className="flex items-start gap-2">
            <Money size={18} variant="Linear" className="mt-0.5 shrink-0 text-[#89122e]" />
            Cash on delivery. Pay when it arrives.
          </li>
        </ul>

        {errors.form && (
          <p role="alert" className="rounded-2xl bg-[#fef2f3] px-4 py-3 text-sm leading-5 text-[#d02533]">
            {errors.form}
          </p>
        )}

        {codOff ? (
          <p className="text-sm leading-5 text-[#525866]">
            Online ordering is paused right now. To order, call us: <StorePhone className="font-medium text-[#89122e]" />
          </p>
        ) : (
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-14 w-full items-center justify-center rounded-full bg-[#89122e] px-6 text-base font-medium text-white transition-colors hover:bg-[#750d2e] disabled:opacity-60"
          >
            {pending ? "Placing order..." : count > 0 ? `Order ${count} ${unit}` : "Place order"}
          </button>
        )}
      </section>
    </form>
  );
}
