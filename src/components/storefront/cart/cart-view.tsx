"use client";

import { watchCount } from "@/lib/storefront/bag";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight2, Award, CallCalling, Money, Refresh2, Truck } from "@/lib/iconsax";
import { addToCart, cartCount, cartSubtotal, removeFromCart, saveForLater, setCartQty, useBag } from "@/components/storefront/bag-store";
import { usePoints } from "@/components/storefront/account/points-store";
import { useDeliveryRules } from "@/components/storefront/store-config";
import { FlowBanner, Stepper, SummaryLine, SummaryShell } from "@/components/storefront/checkout/shared";
import type { ShopProduct } from "@/lib/storefront/shop-catalog";
import { bdt } from "@/components/storefront/product/shared";

const PRICE = "text-[#d54033]";

/** Figma "08 Cart" (4440:11854). */
export function CartView({
  suggestions,
  giftBox,
  place,
  savedZone,
}: {
  suggestions: ShopProduct[];
  giftBox: ShopProduct | null;
  /** "Dhanmondi, Dhaka" from the customer's last order, if any. */
  place: string | null;
  savedZone: string;
}) {
  const { cart, seeded } = useBag();
  const { balance } = usePoints();
  const rules = useDeliveryRules();
  const [zoneKey, setZone] = useState<string>(savedZone);
  const zone = rules.validZone(zoneKey);
  const zoneInfo = rules.zoneFor(zone);
  const FREE_DELIVERY_MIN = rules.freeMin;
  const pointsEarned = rules.pointsEarned;
  const [code, setCode] = useState("");
  const [codeSaved, setCodeSaved] = useState<string | null>(null);

  if (!seeded)
    return (
      <div className="flex w-full flex-col gap-9">
        <div className="h-[176px] w-full animate-pulse rounded-3xl bg-[#f5f7fa]" />
        <div className="h-[600px] w-full animate-pulse rounded-[20px] bg-[#f5f7fa]" aria-label="Loading your cart" />
      </div>
    );

  const count = cartCount(cart);
  const subtotal = cartSubtotal(cart);
  const savings = cart.reduce((s, l) => s + (l.compareAt && l.compareAt > l.price ? (l.compareAt - l.price) * l.qty : 0), 0);
  const fee = rules.fee(zone, subtotal, watchCount(cart));
  const total = subtotal + fee;
  const remaining = Math.max(0, FREE_DELIVERY_MIN - subtotal);
  const usable = Math.max(0, Math.min(balance, Math.floor((subtotal * rules.maxPointsShare) / 100)));
  const inCart = new Set(cart.map((l) => l.slug));
  const ideas = suggestions.filter((p) => !inCart.has(p.slug) && p.price !== null).slice(0, 3);
  const defaultZone = rules.zones[0]?.key;
  const checkoutHref = `/checkout${zone !== defaultZone || codeSaved ? "?" : ""}${new URLSearchParams({
    ...(zone !== defaultZone ? { zone } : {}),
    ...(codeSaved ? { voucher: codeSaved } : {}),
  }).toString()}`;

  const addSuggestion = (p: ShopProduct) =>
    addToCart({ slug: p.slug, name: p.name.split(" · ")[0], variant: p.name.split(" · ")[1] ?? "", price: p.price!, compareAt: p.compareAt, image: p.image, category: p.categorySlug });

  const banner = (
    <FlowBanner
      title="Packed by hand, delivered with care"
      subtitle="Every item is checked before it ships. Pay when it reaches you."
      chips={[
        { icon: Money, label: "Cash on delivery" },
        { icon: Refresh2, label: "Easy returns in 7 days" },
        ...(cart.length && pointsEarned(total) > 0 ? [{ icon: Award, label: `${pointsEarned(total)} points on this order` }] : []),
      ]}
    />
  );

  if (cart.length === 0) {
    return (
      <>
      {banner}
      <div className="flex w-full flex-col items-center gap-3 rounded-[20px] border border-dashed border-[#e1e4ea] px-6 py-20 text-center">
        <Image src="/illustrations/no-results.svg" alt="" width={200} height={150} />
        <p className="text-2xl font-medium leading-8 text-[#181b25]">Your cart is empty</p>
        <p className="max-w-[380px] text-base leading-6 text-[#525866]">Add something you like and it waits here.</p>
        <Link href="/search" className="mt-2 inline-flex h-14 whitespace-nowrap items-center rounded-full bg-[#89122e] px-6 text-base font-medium text-white hover:bg-[#750d2e]">
          Browse all products
        </Link>
      </div>
      </>
    );
  }

  return (
    <>
    {banner}
    <Stepper current={1} />
    <div className="flex w-full flex-col items-start gap-5 lg:flex-row">
      <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
        {/* Free delivery */}
        {rules.hasFreeDelivery && (
        <div className="flex flex-col gap-2.5 rounded-2xl bg-[#fdf1f4] px-5 py-4">
          <div className="flex flex-wrap items-center gap-2.5 tracking-[-0.1px]">
            <Truck size={20} variant="Linear" color="#750d2e" />
            <p className="min-w-0 flex-1 text-base leading-6 text-[#181b25]">
              {remaining > 0 ? (
                <>
                  Add <span className="font-medium text-[#d54033]">{bdt(remaining)}</span> more for free delivery · {rules.freeLabel}
                </>
              ) : (
                `You get free delivery · ${rules.freeLabel}`
              )}
            </p>
            <span className="text-sm font-medium leading-5 text-[#d54033]">
              {bdt(subtotal)} / {bdt(FREE_DELIVERY_MIN)}
            </span>
          </div>
          <span className="h-1.5 w-full overflow-hidden rounded-[3px] bg-white">
            <span className="block h-1.5 rounded-[3px] bg-[#89122e] transition-[width]" style={{ width: `${Math.min(1, subtotal / FREE_DELIVERY_MIN) * 100}%` }} />
          </span>
        </div>
        )}

        {/* Items */}
        <ul className="flex flex-col rounded-[20px] border border-[#e1e4ea] px-4 py-2 md:px-6">
          {cart.map((l, i) => (
            <li key={`${l.slug}|${l.variant}`} className={`grid grid-cols-[80px_1fr] items-center gap-x-4 gap-y-3 py-5 sm:flex sm:gap-5 ${i ? "border-t border-[#f2f5f8]" : ""}`}>
              <Link href={`/product/${l.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-[14px] bg-[#f9f9f9] md:size-24">
                {l.image && <Image src={l.image} alt={l.name} fill sizes="96px" className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 tracking-[-0.1px]">
                <Link href={`/product/${l.slug}`} className="text-lg font-medium leading-7 text-[#181b25] hover:text-[#750d2e]">
                  {l.name}
                </Link>
                {l.variant && <p className="text-sm leading-5 text-[#717784]">{l.variant}</p>}
                <span className="rounded-full bg-[#ebf8cc] px-2 py-0.5 text-xs font-medium leading-4 text-[#1d4b03]">In stock</span>
                <div className="flex gap-4 pt-1 text-sm font-medium leading-5 text-[#525866]">
                  <button type="button" onClick={() => saveForLater(l.slug)} className="underline underline-offset-2 hover:text-[#181b25]">
                    Save for later
                  </button>
                  <button type="button" onClick={() => removeFromCart(l.slug, l.variant)} className="underline underline-offset-2 hover:text-[#d54033]">
                    Remove
                  </button>
                </div>
              </div>
              <div className="col-start-2 flex w-fit items-center rounded-full border border-[#e1e4ea]">
                <button type="button" aria-label={`Decrease ${l.name}`} onClick={() => setCartQty(l.slug, l.qty - 1, l.variant)} className="flex size-10 items-center justify-center text-lg font-medium text-[#717784] hover:text-[#181b25]">
                  −
                </button>
                <span aria-live="polite" className="flex size-10 items-center justify-center text-base font-medium text-[#181b25]">
                  {l.qty}
                </span>
                <button
                  type="button"
                  aria-label={`Increase ${l.name}`}
                  disabled={l.qty >= 20}
                  onClick={() => setCartQty(l.slug, l.qty + 1, l.variant)}
                  className="flex size-10 items-center justify-center text-lg font-medium text-[#717784] hover:text-[#181b25] disabled:opacity-30"
                >
                  +
                </button>
              </div>
              <div className="col-span-2 flex items-baseline justify-between gap-2 whitespace-nowrap tracking-[-0.1px] sm:col-span-1 sm:ml-auto sm:w-24 sm:flex-col sm:items-end sm:gap-0.5">
                <span className={`order-2 text-lg font-medium leading-7 sm:order-none ${PRICE}`}>{bdt(l.price * l.qty)}</span>
                {l.qty > 1 ? (
                  <span className={`text-xs leading-4 ${PRICE}`}>{bdt(l.price)} each</span>
                ) : (
                  l.compareAt && l.compareAt > l.price ? <s className="text-sm leading-5 text-[#99a0ae]">{bdt(l.compareAt)}</s> : <span />
                )}
              </div>
            </li>
          ))}
        </ul>

        {/* Gift box */}
        {giftBox && giftBox.price !== null && !inCart.has(giftBox.slug) && (
          <div className="flex flex-wrap items-center gap-4 rounded-[20px] border border-[#e1e4ea] p-4">
            <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#f9f9f9]">
              {giftBox.image && <Image src={giftBox.image} alt="" fill sizes="64px" className="object-cover" />}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1 tracking-[-0.1px]">
              <p className="text-base font-medium leading-6 text-[#181b25]">Sending it as a gift?</p>
              <p className="text-sm leading-5 text-[#525866]">
                Add our signature gift box · <span className={`font-medium ${PRICE}`}>{bdt(giftBox.price)}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => addSuggestion(giftBox)}
              className="h-14 whitespace-nowrap rounded-full border border-[#e1e4ea] bg-white px-5 text-sm font-medium text-[#181b25] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)] hover:bg-[#f5f7fa]"
            >
              Add gift box
            </button>
          </div>
        )}

        {/* Suggestions */}
        {ideas.length > 0 && (
          <div className="flex flex-col gap-4 pt-4">
            <p className="text-xl font-medium leading-[30px] tracking-[-0.1px] text-[#181b25]">You might also like</p>
            <ul className="grid gap-4 sm:grid-cols-3">
              {ideas.map((p) => (
                <li key={p.slug} className="flex items-center gap-3 rounded-2xl bg-[#f5f7fa] p-3">
                  <Link href={`/product/${p.slug}`} className="relative size-16 shrink-0 overflow-hidden rounded-[10px] bg-[#f9f9f9]">
                    {p.image && <Image src={p.image} alt={p.name} fill sizes="64px" className="object-cover" />}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5 font-medium tracking-[-0.1px]">
                    <Link href={`/product/${p.slug}`} className="line-clamp-2 text-sm leading-5 text-[#181b25]">
                      {p.name}
                    </Link>
                    <div className="flex items-center justify-between text-sm leading-5">
                      <span className={PRICE}>{bdt(p.price!)}</span>
                      <button type="button" onClick={() => addSuggestion(p)} className="text-[#181b25] underline underline-offset-2">
                        + Add
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Summary — Figma 4440:12273 */}
      <SummaryShell
        deliveringTo={`${place ? `${place} · ` : ""}${zoneInfo.label}`}
        onChange={() => { const i = rules.zones.findIndex((z) => z.key === zone); setZone(rules.zones[(i + 1) % rules.zones.length].key); }}
        footnotes={
          <ul className="flex flex-col gap-2.5 text-sm leading-5 tracking-[-0.1px] text-[#525866]">
            <li className="flex items-center gap-2">
              <Money size={16} variant="Linear" color="currentColor" className="shrink-0" />
              Cash on delivery all over Bangladesh
            </li>
            <li className="flex items-center gap-2">
              <CallCalling size={16} variant="Linear" color="currentColor" className="shrink-0" />
              We confirm every order by phone before it ships
            </li>
            <li className="flex items-center gap-2">
              <Refresh2 size={16} variant="Linear" color="currentColor" className="shrink-0" />
              7-day easy returns
            </li>
          </ul>
        }
      >
        <p className="text-xl font-medium leading-[30px] tracking-[-0.1px] text-[#181b25]">Order summary</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (code.trim()) setCodeSaved(code.trim().toUpperCase());
          }}
          className="flex h-14 items-center gap-2 rounded-full border border-[#e1e4ea] pl-5 pr-2"
        >
          <Money size={18} variant="Linear" color="#717784" className="shrink-0" />
          <input
            value={codeSaved ?? code}
            readOnly={!!codeSaved}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Promo or voucher code"
            aria-label="Promo or voucher code"
            className="min-w-0 flex-1 bg-transparent text-base leading-6 text-[#181b25] outline-none placeholder:text-[#717784]"
          />
          {codeSaved ? (
            <button
              type="button"
              onClick={() => {
                setCodeSaved(null);
                setCode("");
              }}
              className="h-10 shrink-0 rounded-full border border-[#e1e4ea] px-4 text-sm font-medium text-[#181b25]"
            >
              Remove
            </button>
          ) : (
            <button type="submit" className="h-10 shrink-0 rounded-full border border-[#e1e4ea] bg-white px-4 text-sm font-medium text-[#181b25] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)]">
              Apply
            </button>
          )}
        </form>
        {codeSaved && <p className="-mt-3 text-xs leading-4 text-[#525866]">We’ll check {codeSaved} and apply it at checkout.</p>}
        <div className="h-px w-full bg-[#f2f5f8]" />
        <dl className="flex flex-col gap-[18px]">
          <SummaryLine size="md" label={`Subtotal (${count} ${count === 1 ? "item" : "items"})`} value={bdt(subtotal)} />
          {savings > 0 && <SummaryLine size="md" label="You save" value={`−${bdt(savings)}`} tone="success" />}
          <SummaryLine size="md" label={`Delivery · ${zoneInfo.label}`} value={fee ? bdt(fee) : "Free"} />
        </dl>
        <div className="h-px w-full bg-[#f2f5f8]" />
        <div className="flex items-center justify-between font-medium tracking-[-0.1px]">
          <span className="text-xl leading-[30px] text-[#181b25]">Total</span>
          <span className={`text-2xl leading-8 ${PRICE}`}>{bdt(total)}</span>
        </div>
        {usable > 0 && (
          <p className="flex items-center gap-2.5 rounded-xl bg-[#fdf1f4] px-3.5 py-3 text-sm font-medium leading-5 tracking-[-0.1px] text-[#750d2e]">
            <Award size={18} variant="Linear" color="currentColor" className="shrink-0" />
            You have {balance.toLocaleString("en-US")} points. Use up to {bdt(usable)} at checkout
          </p>
        )}
        <Link
          href={checkoutHref}
          className="flex items-center justify-center gap-2 h-14 whitespace-nowrap rounded-full bg-[#89122e] px-5 text-base font-medium leading-6 tracking-[-0.1px] text-white transition-colors hover:bg-[#750d2e]"
        >
          Go to checkout
          <ArrowRight2 data-motion="slide" size={20} variant="Linear" color="currentColor" />
        </Link>
      </SummaryShell>
    </div>
    </>
  );
}
