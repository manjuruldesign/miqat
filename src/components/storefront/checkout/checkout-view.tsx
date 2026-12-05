"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useBag, clearCart } from "@/components/storefront/bag-store";
import { spendAtCheckout } from "@/components/storefront/account/points-store";
import { addPlacedOrder, type PlacedOrder } from "@/components/storefront/account/orders-store";
import { placeOrder as placeOrderAction } from "@/lib/storefront/place-order";
import { OrderPlacedModal } from "./order-placed-modal";
import { Award, Card, Money, Wallet, Wallet2 } from "@/lib/iconsax";
import type { Icon } from "iconsax-react";
import { DEMO_PROFILE, formatBDT, formatNumber } from "@/lib/storefront/account";
import { FieldLabel, ProductThumb, SelectInput, TextInput, Toggle, useToast } from "@/components/storefront/account/ui";
import { usePoints } from "@/components/storefront/account/points-store";

export type CheckoutItem = { slug: string; name: string; variant: string; price: number; compareAt: number | null; qty: number };

const DELIVERY = {
  inside: { label: "Inside Dhaka", eta: "Arrives in 2–3 days", fee: 70 },
  outside: { label: "Outside Dhaka", eta: "Arrives in 3–5 days", fee: 130 },
} as const;

const PAYMENTS: { id: string; label: string; body: string; icon: Icon }[] = [
  { id: "cod", label: "Cash on delivery", body: "Pay in cash when your order arrives", icon: Money },
  { id: "bkash", label: "bKash", body: "Pay instantly with your bKash account", icon: Wallet2 },
  { id: "nagad", label: "Nagad", body: "Pay instantly with your Nagad account", icon: Wallet },
  { id: "card", label: "Card", body: "Visa, Mastercard or Amex — secured by SSLCommerz", icon: Card },
];

const AREAS: Record<string, string[]> = {
  Dhaka: ["Dhanmondi", "Gulshan", "Banani", "Mirpur", "Mohammadpur", "Uttara", "Motijheel", "Bashundhara"],
  Chattogram: ["Agrabad", "Panchlaish", "Khulshi", "Halishahar"],
  Khulna: ["Sonadanga", "Khalishpur", "Daulatpur"],
  Satkhira: ["Shyamnagar", "Satkhira Sadar", "Kaliganj"],
  Sylhet: ["Zindabazar", "Ambarkhana", "Upashahar"],
  Rajshahi: ["Boalia", "Motihar", "Shah Makhdum"],
};

const VOUCHER_RULES: Record<string, { amount: number; min: number }> = {
  "free-delivery": { amount: -1, min: 0 },
  "300-off": { amount: 300, min: 1500 },
  "500-off": { amount: 500, min: 2500 },
  "1500-off": { amount: 1500, min: 6000 },
};

/** "Sun 6 – Mon 7 Dec" — working-day window from today. */
function etaRange(zone: "inside" | "outside") {
  const [a, b] = zone === "inside" ? [2, 3] : [3, 5];
  const d = (n: number) => {
    const x = new Date();
    x.setDate(x.getDate() + n);
    return x;
  };
  const fmt = (x: Date, month: boolean) =>
    x.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", ...(month ? { month: "short" } : {}) }).replace(",", "");
  const from = d(a);
  const to = d(b);
  return `${fmt(from, from.getMonth() !== to.getMonth())} – ${fmt(to, true)}`;
}

function Radio({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] bg-white ${
        checked ? "border-[#89122e]" : "border-[#cacfd8]"
      }`}
    >
      {checked && <span className="size-2.5 rounded-full bg-[#89122e]" />}
    </span>
  );
}

function optionClass(active: boolean) {
  return `flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-[18px] py-4 text-left transition-colors ${
    active ? "border-[1.5px] border-[#89122e] bg-[#fdf1f4]" : "border border-[#e1e4ea] hover:bg-[#f9f9fb]"
  }`;
}

function CardTitle({ n, children }: { n: number; children: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-7 items-center justify-center rounded-full bg-[#fdf1f4] text-sm font-medium text-[#750d2e]">{n}</span>
      <h2 className="text-xl font-medium leading-[30px] tracking-[-0.1px] text-[#181b25]">{children}</h2>
    </div>
  );
}

export function CheckoutView() {
  const toast = useToast();
  const { cart, seeded } = useBag();
  const items: (CheckoutItem & { image: string | null })[] = cart.map((l) => ({
    slug: l.slug,
    name: l.name,
    variant: l.variant,
    price: l.price,
    compareAt: l.compareAt ?? null,
    qty: l.qty,
    image: l.image,
  }));
  const [pending, startTransition] = useTransition();
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const { balance, vouchers } = usePoints();

  const [form, setForm] = useState({
    name: DEMO_PROFILE.fullName,
    phone: DEMO_PROFILE.phone,
    email: DEMO_PROFILE.email,
    district: "Dhaka",
    area: "Dhanmondi",
    postcode: "1209",
    address: "House 27, Road 9/A, Dhanmondi",
    note: "",
  });
  const [delivery, setDelivery] = useState<keyof typeof DELIVERY>("inside");
  const [payment, setPayment] = useState("cod");
  const [usePointsOn, setUsePointsOn] = useState(true);
  const [points, setPoints] = useState<number | null>(null);
  const [voucherOpen, setVoucherOpen] = useState(false);
  const [voucherInput, setVoucherInput] = useState("");
  const [voucher, setVoucher] = useState<{ code: string; amount: number; label: string } | null>(null);

  // Carried over from the cart page: ?zone=outside&voucher=CODE
  useEffect(() => {
    const t = setTimeout(() => {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("zone") === "outside") setDelivery("outside");
      const code = sp.get("voucher");
      if (code) {
        setVoucherInput(code.toUpperCase());
        setVoucherOpen(true);
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const savings = items.reduce((s, i) => s + (i.compareAt && i.compareAt > i.price ? (i.compareAt - i.price) * i.qty : 0), 0);
  const deliveryFee = DELIVERY[delivery].fee;
  const maxPoints = Math.max(0, Math.min(balance, Math.floor(subtotal * 0.2)));
  const pointsUsed = usePointsOn ? Math.min(points ?? maxPoints, maxPoints) : 0;
  const voucherOff = voucher ? (voucher.amount === -1 ? deliveryFee : voucher.amount) : 0;
  const total = Math.max(0, subtotal + deliveryFee - pointsUsed - voucherOff);
  const earn = Math.floor(total / 100);
  const paymentLabel = PAYMENTS.find((p) => p.id === payment)!.label;
  const pct = maxPoints ? (pointsUsed / maxPoints) * 100 : 0;

  const areas = useMemo(() => AREAS[form.district] ?? [form.area], [form.district, form.area]);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  function applyVoucher() {
    const code = voucherInput.trim().toUpperCase();
    const owned = vouchers.find((v) => v.code === code);
    if (!owned) {
      toast("That code isn’t in your account — redeem one from MIQAT points");
      return;
    }
    const rule = VOUCHER_RULES[owned.voucherId] ?? { amount: 0, min: 0 };
    if (subtotal < rule.min) {
      toast(`This voucher needs an order of ${formatBDT(rule.min)} or more`);
      return;
    }
    setVoucher({ code, amount: rule.amount, label: owned.title });
    setVoucherOpen(false);
    toast(`${owned.title} applied`);
  }

  function placeOrder() {
    if (!form.name.trim() || form.phone.replace(/\D/g, "").length < 10 || !form.address.trim()) {
      toast("Please add your name, a valid phone number and address");
      return;
    }
    const address = [form.address.trim(), form.area, form.district, form.postcode].filter(Boolean).join(", ");
    const snapshot = items;
    startTransition(async () => {
      const res = await placeOrderAction({
        items: snapshot.map((i) => ({ slug: i.slug, qty: i.qty })),
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address,
        zone: delivery,
        payment,
        points: pointsUsed,
        voucherCode: voucher?.code ?? null,
        voucherAmount: voucherOff,
        note: form.note,
      });
      if (!res.ok) {
        toast(res.error);
        return;
      }
      const order: PlacedOrder = {
        id: res.number,
        placedOn: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
        status: "to-confirm",
        itemCount: snapshot.reduce((n, i) => n + i.qty, 0),
        total: res.total,
        thumbs: snapshot.map((i) => i.name),
        images: snapshot.map((i) => i.image),
        detail: `${etaRange(delivery)} · ${form.area}`,
        secondaryAction: "Track order",
        payment: paymentLabel,
        name: form.name.trim(),
        phone: form.phone.trim(),
        address,
        eta: etaRange(delivery),
        zone: `${DELIVERY[delivery].label}  ·  ${delivery === "inside" ? "2–3" : "3–5"} working days`,
        pointsToEarn: Math.floor(res.total / 100),
      };
      addPlacedOrder(order);
      spendAtCheckout(Math.min(pointsUsed, res.discount), res.number, voucher?.code);
      clearCart();
      setPlaced(order);
    });
  }

  if (placed) {
    return <OrderPlacedModal order={placed} />;
  }

  if (!seeded) {
    return <div className="h-[640px] w-full animate-pulse rounded-[20px] bg-[#f5f7fa]" aria-label="Loading your bag" />;
  }

  if (items.length === 0) {
    return (
      <div className="flex w-full flex-col items-center gap-3 rounded-[20px] border border-dashed border-[#e1e4ea] px-6 py-20 text-center">
        <p className="text-xl font-medium leading-[30px] text-[#181b25]">Your bag is empty</p>
        <p className="max-w-[360px] text-sm leading-5 text-[#717784]">Add something you love, then come back here to check out.</p>
        <Link href="/search" className="mt-2 rounded-full bg-[#89122e] px-6 py-3 text-sm font-medium text-white hover:bg-[#750d2e]">
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-12">
      <ol className="flex flex-wrap items-center gap-3 text-sm font-medium leading-5 tracking-[-0.1px]">
        <li className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full bg-[#ebf8cc] text-xs text-[#1d4b03]">✓</span>
          <span className="text-[#181b25]">Bag</span>
        </li>
        <li aria-hidden className="h-px w-12 bg-[#cacfd8]" />
        <li className="flex items-center gap-2" aria-current="step">
          <span className="flex size-6 items-center justify-center rounded-full bg-[#89122e] text-xs text-white">2</span>
          <span className="text-[#181b25]">Delivery &amp; payment</span>
        </li>
        <li aria-hidden className="h-px w-12 bg-[#cacfd8]" />
        <li className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full border border-[#cacfd8] text-xs text-[#717784]">3</span>
          <span className="text-[#717784]">Confirmation</span>
        </li>
      </ol>

      <div className="flex w-full flex-col items-start gap-10 lg:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-6">
          <section className="flex w-full flex-col gap-5 rounded-[20px] border border-[#e1e4ea] p-5 md:p-7">
            <CardTitle n={1}>Delivery details</CardTitle>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Full name</FieldLabel>
                <TextInput value={form.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" />
              </label>
              <label className="flex flex-col gap-1.5">
                <FieldLabel>Phone number</FieldLabel>
                <div className="flex w-full items-center gap-2.5 rounded-xl border border-[#e1e4ea] px-4 py-3 transition-[border-color,box-shadow] focus-within:border-[#89122e] focus-within:shadow-[0_0_0_0.5px_#89122e]">
                  <span className="text-base font-medium leading-6 text-[#181b25]">+880</span>
                  <span aria-hidden className="h-5 w-px bg-[#e1e4ea]" />
                  <input
                    value={form.phone}
                    onChange={(e) => set("phone")(e.target.value)}
                    inputMode="tel"
                    autoComplete="tel-national"
                    aria-label="Phone number"
                    className="min-w-0 flex-1 bg-transparent text-base leading-6 text-[#181b25] outline-none"
                  />
                </div>
                <span className="text-xs font-medium leading-4 text-[#717784]">We’ll call to confirm before dispatch</span>
              </label>
              <label className="flex flex-col gap-1.5">
                <FieldLabel optional>Email</FieldLabel>
                <TextInput type="email" value={form.email} onChange={(e) => set("email")(e.target.value)} autoComplete="email" />
              </label>
              <div className="flex flex-col gap-1.5">
                <FieldLabel>District</FieldLabel>
                <SelectInput
                  ariaLabel="District"
                  value={form.district}
                  onChange={(v) => {
                    setForm((f) => ({ ...f, district: v, area: (AREAS[v] ?? [""])[0] }));
                    setDelivery(v === "Dhaka" ? "inside" : "outside");
                  }}
                  options={Object.keys(AREAS)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <FieldLabel>Area / thana</FieldLabel>
                <SelectInput ariaLabel="Area or thana" value={form.area} onChange={set("area")} options={areas} />
              </div>
              <label className="flex flex-col gap-1.5">
                <FieldLabel optional>Postcode</FieldLabel>
                <TextInput value={form.postcode} onChange={(e) => set("postcode")(e.target.value)} inputMode="numeric" />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <FieldLabel>Full address</FieldLabel>
              <TextInput value={form.address} onChange={(e) => set("address")(e.target.value)} autoComplete="street-address" />
            </label>
            <label className="flex flex-col gap-1.5">
              <FieldLabel optional>Delivery note</FieldLabel>
              <TextInput value={form.note} onChange={(e) => set("note")(e.target.value)} placeholder="e.g. call before arriving, leave with guard" />
            </label>

            <p className="text-sm font-medium leading-5 text-[#181b25]">Delivery method</p>
            <div role="radiogroup" aria-label="Delivery method" className="grid gap-3 md:grid-cols-2">
              {(Object.keys(DELIVERY) as (keyof typeof DELIVERY)[]).map((k) => {
                const d = DELIVERY[k];
                const active = delivery === k;
                return (
                  <button key={k} type="button" role="radio" aria-checked={active} onClick={() => setDelivery(k)} className={optionClass(active)}>
                    <Radio checked={active} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-medium">
                      <span className="text-base leading-6 text-[#181b25]">{d.label}</span>
                      <span className="text-xs leading-4 text-[#717784]">{d.eta}</span>
                    </span>
                    <span className="text-base font-medium text-[#181b25]">{formatBDT(d.fee)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="flex w-full flex-col gap-5 rounded-[20px] border border-[#e1e4ea] p-5 md:p-7">
            <CardTitle n={2}>Payment</CardTitle>
            <div role="radiogroup" aria-label="Payment method" className="flex flex-col gap-3">
              {PAYMENTS.map((p) => {
                const active = payment === p.id;
                const IconC = p.icon;
                return (
                  <button key={p.id} type="button" role="radio" aria-checked={active} onClick={() => setPayment(p.id)} className={optionClass(active)}>
                    <Radio checked={active} />
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] border border-[#f2f5f8] bg-white text-[#89122e]">
                      <IconC size={18} variant="Linear" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5 font-medium">
                      <span className="text-base leading-6 text-[#181b25]">{p.label}</span>
                      <span className="text-xs leading-4 text-[#717784]">{p.body}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="flex w-full flex-col gap-5 rounded-[20px] bg-[#f5f7fa] p-6 lg:sticky lg:top-28 lg:w-[400px] lg:shrink-0">
          <div className="flex items-center justify-between font-medium tracking-[-0.1px]">
            <h2 className="text-xl leading-[30px] text-[#181b25]">Your order</h2>
            <Link href="/search" className="text-sm leading-5 text-[#750d2e] hover:underline">
              Add more
            </Link>
          </div>

          <ul className="flex flex-col gap-3.5">
            {items.map((i) => (
              <li key={i.slug} className="flex items-center gap-3">
                <div className="relative">
                  {i.image ? (
                    <span className="relative block size-14 overflow-hidden rounded-[10px] bg-[#f2f5f8]">
                      <Image src={i.image} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                  ) : (
                    <ProductThumb name={i.name} size={56} />
                  )}
                  <span className="absolute -top-1.5 left-11 flex size-5 items-center justify-center rounded-full bg-[#181b25] text-xs font-medium text-white">
                    {i.qty}
                  </span>
                </div>
                <Link href={`/product/${i.slug}`} className="flex min-w-0 flex-1 flex-col font-medium tracking-[-0.1px] hover:underline">
                  <span className="truncate text-sm leading-5 text-[#181b25]">{i.name.split(" · ")[0]}</span>
                  <span className="text-xs leading-4 text-[#717784]">{i.variant}</span>
                </Link>
                <span className="text-sm font-medium text-[#181b25]">{formatBDT(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3 rounded-2xl border border-[#f2a39e] bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-full bg-[#fdf1f4] text-[#89122e]">
                  <Award size={16} variant="Linear" />
                </span>
                <span className="flex flex-col font-medium tracking-[-0.1px]">
                  <span className="text-sm leading-5 text-[#181b25]">Use MIQAT points</span>
                  <span className="text-xs leading-4 text-[#717784]">{formatNumber(balance)} available · 1 pt = ৳1</span>
                </span>
              </div>
              <Toggle label="Use MIQAT points" checked={usePointsOn} onChange={setUsePointsOn} />
            </div>
            {usePointsOn && (
              <>
                <div className="relative h-5 w-full">
                  <div className="absolute top-2 h-1 w-full rounded-[2px] bg-[#f9d4cc]" />
                  <div className="absolute top-2 h-1 rounded-[2px] bg-[#89122e]" style={{ width: `${pct}%` }} />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute top-0 size-5 rounded-full border-2 border-[#89122e] bg-white shadow-[0px_2px_4px_0px_rgba(0,0,0,0.15)]"
                    style={{ left: `calc(${pct}% - ${(pct / 100) * 20}px)` }}
                  />
                  <input
                    type="range"
                    aria-label="Points to use"
                    min={0}
                    max={maxPoints}
                    step={10}
                    value={pointsUsed}
                    onChange={(e) => setPoints(Number(e.target.value))}
                    className="absolute inset-0 w-full cursor-pointer opacity-0"
                  />
                </div>
                <div className="flex items-center justify-between tracking-[-0.1px]">
                  <p className="text-sm leading-5 text-[#525866]">
                    Using <span className="font-medium text-[#750d2e]">{formatNumber(pointsUsed)}</span> points
                  </p>
                  <p className="text-xs font-medium leading-4 text-[#717784]">Max 20% of order</p>
                </div>
              </>
            )}
            <div className="flex flex-col gap-2 border-t border-[#f2f5f8] pt-2.5">
              <div className="flex items-center gap-2 text-xs font-medium leading-4 tracking-[-0.1px]">
                <Money size={14} variant="Linear" className="text-[#717784]" />
                <span className="flex-1 text-[#717784]">
                  {voucher ? `Voucher ${voucher.code} applied` : "Have a voucher code instead?"}
                </span>
                <button
                  type="button"
                  onClick={() => (voucher ? setVoucher(null) : setVoucherOpen((o) => !o))}
                  className="text-[#750d2e] hover:underline"
                >
                  {voucher ? "Remove" : "Apply"}
                </button>
              </div>
              {voucherOpen && !voucher && (
                <div className="flex gap-2">
                  <input
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && applyVoucher()}
                    placeholder="e.g. MQ500-X7K2"
                    aria-label="Voucher code"
                    className="min-w-0 flex-1 rounded-lg border border-[#e1e4ea] px-3 py-2 text-sm uppercase outline-none focus:border-[#89122e]"
                  />
                  <button type="button" onClick={applyVoucher} className="rounded-lg bg-[#181b25] px-3 text-sm font-medium text-white">
                    Apply
                  </button>
                </div>
              )}
            </div>
          </div>

          <dl className="flex flex-col gap-3 border-t border-[#e1e4ea] pt-5 text-sm leading-5 tracking-[-0.1px]">
            <div className="flex justify-between">
              <dt className="text-[#525866]">Subtotal</dt>
              <dd className="font-medium text-[#181b25]">{formatBDT(subtotal)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between">
                <dt className="text-[#525866]">You save</dt>
                <dd className="font-medium text-[#1d4b03]">−{formatBDT(savings)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#525866]">Delivery · {DELIVERY[delivery].label}</dt>
              <dd className="font-medium text-[#181b25]">{formatBDT(deliveryFee)}</dd>
            </div>
            {pointsUsed > 0 && (
              <div className="flex justify-between">
                <dt className="text-[#525866]">MIQAT points ({formatNumber(pointsUsed)} pts)</dt>
                <dd className="font-medium text-[#1d4b03]">−{formatBDT(pointsUsed)}</dd>
              </div>
            )}
            {voucher && (
              <div className="flex justify-between">
                <dt className="text-[#525866]">Voucher · {voucher.label}</dt>
                <dd className="font-medium text-[#1d4b03]">−{formatBDT(voucherOff)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#525866]">Payment · {paymentLabel}</dt>
              <dd className="font-medium text-[#181b25]">Free</dd>
            </div>
          </dl>

          <div className="flex items-center justify-between border-t border-[#e1e4ea] pt-4 font-medium text-[#181b25]">
            <span className="text-lg leading-7">Total</span>
            <span className="text-2xl leading-8">{formatBDT(total)}</span>
          </div>

          <p className="flex items-center gap-1.5 text-xs font-medium leading-4 text-[#750d2e]">
            <Award size={14} variant="Linear" />
            {formatNumber(balance - pointsUsed)} points left · you’ll earn {earn} more on this order
          </p>

          <button
            type="button"
            onClick={placeOrder}
            disabled={pending}
            className="w-full rounded-full bg-[#89122e] px-5 py-4 text-base font-medium leading-6 text-white transition-colors hover:bg-[#750d2e] disabled:opacity-60"
          >
            {pending ? "Placing your order…" : `Place order · ${formatBDT(total)}`}
          </button>
          <p className="text-center text-xs font-medium leading-4 text-[#717784]">
            By placing this order you agree to our terms and returns policy. We’ll call to confirm before dispatch.
          </p>
        </aside>
      </div>
    </div>
  );
}
