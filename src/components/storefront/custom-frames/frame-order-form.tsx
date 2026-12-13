"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { StorePhone, useDeliveryRules } from "@/components/storefront/store-config";
import { MessageText, Money, TickCircle } from "@/lib/iconsax";
import { CUSTOM_FRAME_PATH, MAX_FRAME_NAMES, MAX_NAME_LENGTH, parseNames } from "@/lib/storefront/custom-frames-shared";
import { placeFrameOrder } from "@/lib/storefront/place-frame-order";

const bdt = (n: number) => `৳${n.toLocaleString("en-US")}`;

type Errors = Partial<Record<"names" | "name" | "phone" | "address" | "form", string>>;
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

/** Names, print details and delivery for one design. Cash on delivery; the owner sends a WhatsApp preview before printing. */
export function FrameOrderForm({ design }: { design: { slug: string; name: string; price: number } }) {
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
  const [zonePick, setZone] = useState<string>(rules.zones[0]?.key ?? "inside");
  const zone = rules.validZone(zonePick);

  const names = parseNames(form.names);
  const count = names.length;
  const subtotal = count * design.price;
  const fee = count ? rules.fee(zone, subtotal) : 0;
  const total = subtotal + fee;
  const codOff = rules.payments.cod?.enabled === false;

  const set = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (k in errors || errors.form) setErrors((e) => ({ ...e, [k]: undefined, form: undefined }));
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (count === 0) next.names = "অন্তত একটি নাম লিখুন";
    else if (count > MAX_FRAME_NAMES) next.names = `এক অর্ডারে সর্বোচ্চ ${MAX_FRAME_NAMES}টি নাম দেওয়া যায়`;
    else if (names.some((n) => n.length > MAX_NAME_LENGTH)) next.names = `প্রতিটি নাম ${MAX_NAME_LENGTH} অক্ষরের মধ্যে রাখুন`;
    if (!form.name.trim()) next.name = "আপনার নাম লিখুন";
    if (form.phone.replace(/\D/g, "").length < 10) next.phone = "সঠিক ফোন নম্বর লিখুন";
    if (!form.address.trim()) next.address = "বাসা, রোড, এলাকা আর জেলা লিখুন";
    setErrors(next);
    const first = (["names", "name", "phone", "address"] as const).find((k) => next[k]);
    if (first) {
      document.getElementById(`fo-${first}`)?.focus();
      return;
    }
    startTransition(async () => {
      const res = await placeFrameOrder({
        design: design.slug,
        names,
        institution: form.institution.trim(),
        year: form.year.trim(),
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
      setPlaced({ number: res.number, count, total: res.total, phone: form.phone.trim() });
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
          <h2 className="text-xl font-medium leading-[30px] text-[#181b25]">অর্ডার পেয়েছি, জাযাকাল্লাহু খাইরান</h2>
          <p className="text-sm leading-6 text-[#525866]">
            অর্ডার নম্বর <span className="font-medium text-[#181b25]">{placed.number}</span> · {placed.count}টি ফ্রেম · মোট{" "}
            <span className="font-medium text-[#d54033]">{bdt(placed.total)}</span>
          </p>
        </div>
        <p className="text-sm leading-6 text-[#525866]">
          নামগুলো বসিয়ে শিগগিরই {placed.phone} নম্বরের WhatsApp-এ প্রিভিউ পাঠাব। আপনি ঠিক আছে বললে তবেই প্রিন্ট করব। কোনো প্রশ্ন থাকলে ফোন দিন:{" "}
          <StorePhone className="font-medium text-[#89122e]" />
        </p>
        <Link href={CUSTOM_FRAME_PATH} className="inline-flex h-12 items-center rounded-full border border-[#e1e4ea] px-5 text-sm font-medium text-[#181b25] hover:border-[#89122e] hover:text-[#89122e]">
          আরও ডিজাইন দেখুন
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Section n={1} title="নাম আর লেখা">
        <Textarea
          id="fo-names"
          label="নামগুলো"
          rows={6}
          value={form.names}
          onChange={(e) => set("names")(e.target.value)}
          placeholder={"প্রতি লাইনে একটি নাম\nযেমন:\nজান্নাতুল মাওয়া\nফাতিমা আক্তার"}
          error={errors.names}
          hint="প্রতি লাইনে একটি নাম। যতগুলো নাম, ততগুলো ফ্রেম। আরবি, বাংলা বা ইংরেজি, যেভাবে প্রিন্ট হবে সেভাবে লিখুন।"
        />
        <p className="-mt-1 text-sm font-medium leading-5 text-[#181b25]" aria-live="polite">
          {count > 0 ? `${count}টি নাম = ${count}টি ফ্রেম` : "এখনো কোনো নাম নেই"}
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="fo-institution"
            label="প্রতিষ্ঠানের নাম"
            optional
            value={form.institution}
            onChange={(e) => set("institution")(e.target.value)}
            placeholder="মাদরাসা বা প্রতিষ্ঠানের নাম"
            maxLength={150}
          />
          <Input
            id="fo-year"
            label="সাল বা ব্যাচ"
            optional
            value={form.year}
            onChange={(e) => set("year")(e.target.value)}
            placeholder="যেমন: ২০২৭ বা ১৪৪৮ হি."
            maxLength={40}
          />
        </div>
        <Textarea
          id="fo-instructions"
          label="বিশেষ নির্দেশনা (ঐচ্ছিক)"
          rows={3}
          value={form.instructions}
          onChange={(e) => set("instructions")(e.target.value)}
          placeholder="যেমন: নামের আগে উপাধি থাকবে, ক্লাসের নাম, বা অন্য কোনো লেখা"
          maxLength={500}
        />
      </Section>

      <Section n={2} title="ডেলিভারির তথ্য">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input id="fo-name" label="আপনার নাম" value={form.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" placeholder="আপনার পুরো নাম" error={errors.name} />
          <Input
            id="fo-phone"
            label="ফোন নম্বর (WhatsApp)"
            phone
            value={form.phone}
            onChange={(e) => set("phone")(e.target.value)}
            placeholder="1XXX-XXXXXX"
            error={errors.phone}
            hint={errors.phone ? undefined : "এই নম্বরে প্রিভিউ পাঠাব"}
          />
        </div>
        <Input id="fo-email" label="ইমেইল" optional type="email" value={form.email} onChange={(e) => set("email")(e.target.value)} autoComplete="email" placeholder="name@example.com" />
        <Textarea
          id="fo-address"
          label="পুরো ঠিকানা"
          rows={3}
          value={form.address}
          onChange={(e) => set("address")(e.target.value)}
          autoComplete="street-address"
          placeholder="বাসা, রোড, এলাকা আর জেলা"
          error={errors.address}
        />
        {rules.zones.length > 1 && (
          <div role="radiogroup" aria-label="ডেলিভারি এলাকা" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

      <section aria-label="অর্ডারের হিসাব" className="flex flex-col gap-3 rounded-[24px] bg-[#f9f9f9] p-5 sm:p-6">
        <dl className="flex flex-col gap-2 text-sm leading-5">
          <div className="flex justify-between gap-3">
            <dt className="text-[#525866]">
              {design.name} · {count}টি × {bdt(design.price)}
            </dt>
            <dd className="font-medium text-[#181b25]">{bdt(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-[#525866]">ডেলিভারি{rules.flat ? "" : ` (${rules.zoneFor(zone).label})`}</dt>
            <dd className="font-medium text-[#181b25]">{count ? (fee === 0 ? "ফ্রি" : bdt(fee)) : "-"}</dd>
          </div>
          <div className="mt-1 flex justify-between gap-3 border-t border-[#e1e4ea] pt-3 text-base">
            <dt className="font-medium text-[#181b25]">মোট</dt>
            <dd className="font-medium text-[#d54033]">{bdt(total)}</dd>
          </div>
        </dl>
        <ul className="flex flex-col gap-2 text-sm leading-5 text-[#525866]">
          <li className="flex items-start gap-2">
            <MessageText size={18} variant="Linear" className="mt-0.5 shrink-0 text-[#89122e]" />
            প্রিন্টের আগে WhatsApp-এ প্রিভিউ পাঠাব, আপনি ঠিক বললে তবেই প্রিন্ট।
          </li>
          <li className="flex items-start gap-2">
            <Money size={18} variant="Linear" className="mt-0.5 shrink-0 text-[#89122e]" />
            ক্যাশ অন ডেলিভারি। ফ্রেম হাতে পেয়ে টাকা দিন।
          </li>
        </ul>

        {errors.form && (
          <p role="alert" className="rounded-2xl bg-[#fef2f3] px-4 py-3 text-sm leading-5 text-[#d02533]">
            {errors.form}
          </p>
        )}

        {codOff ? (
          <p className="text-sm leading-5 text-[#525866]">
            অনলাইনে অর্ডার এখন বন্ধ আছে। অর্ডার করতে ফোন দিন: <StorePhone className="font-medium text-[#89122e]" />
          </p>
        ) : (
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-14 w-full items-center justify-center rounded-full bg-[#89122e] px-6 text-base font-medium text-white transition-colors hover:bg-[#750d2e] disabled:opacity-60"
          >
            {pending ? "অর্ডার হচ্ছে..." : count > 0 ? `${count}টি ফ্রেম অর্ডার করুন` : "অর্ডার করুন"}
          </button>
        )}
      </section>
    </form>
  );
}
