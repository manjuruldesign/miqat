"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight2, Award, CallCalling, Location, Money, Refresh2, Truck } from "@/lib/iconsax";
import { addToCart, cartCount, cartSubtotal, removeFromCart, saveForLater, setCartQty, useBag } from "@/components/storefront/bag-store";
import { usePoints } from "@/components/storefront/account/points-store";
import { FREE_DELIVERY_MIN } from "@/lib/storefront/bag";
import type { ShopProduct } from "@/lib/storefront/shop-catalog";
import { bdt } from "@/components/storefront/product/shared";

const ZONES = { inside: { label: "Inside Dhaka", fee: 70 }, outside: { label: "Outside Dhaka", fee: 130 } } as const;

/** Figma "08 Cart" (4440:11854). */
export function CartView({ suggestions, giftBox }: { suggestions: ShopProduct[]; giftBox: ShopProduct | null }) {
  const { cart, seeded } = useBag();
  const { balance } = usePoints();
  const [zone, setZone] = useState<keyof typeof ZONES>("inside");
  const [code, setCode] = useState("");
  const [codeSaved, setCodeSaved] = useState<string | null>(null);

  if (!seeded) return <div className="h-[600px] w-full animate-pulse rounded-[20px] bg-[#f5f7fa]" aria-label="Loading your cart" />;

  const count = cartCount(cart);
  const subtotal = cartSubtotal(cart);
  const savings = cart.reduce((s, l) => s + (l.compareAt && l.compareAt > l.price ? (l.compareAt - l.price) * l.qty : 0), 0);
  const fee = ZONES[zone].fee;
  const total = subtotal + fee;
  const remaining = Math.max(0, FREE_DELIVERY_MIN - subtotal);
  const usable = Math.max(0, Math.min(balance, Math.floor(subtotal * 0.2)));
  const inCart = new Set(cart.map((l) => l.slug));
  const ideas = suggestions.filter((p) => !inCart.has(p.slug) && p.price !== null).slice(0, 3);
  const checkoutHref = `/checkout${zone === "outside" || codeSaved ? "?" : ""}${new URLSearchParams({
    ...(zone === "outside" ? { zone } : {}),
    ...(codeSaved ? { voucher: codeSaved } : {}),
  }).toString()}`;

  const addSuggestion = (p: ShopProduct) =>
    addToCart({ slug: p.slug, name: p.name.split(" · ")[0], variant: p.name.split(" · ")[1] ?? "", price: p.price!, compareAt: p.compareAt, image: p.image });

  if (cart.length === 0) {
    return (
      <div className="flex w-full flex-col items-center gap-3 rounded-[20px] border border-dashed border-[#e1e4ea] px-6 py-20 text-center">
        <Image src="/illustrations/no-results.svg" alt="" width={200} height={150} />
        <p className="text-2xl font-medium leading-8 text-[#181b25]">Your cart is empty</p>
        <p className="max-w-[380px] text-base leading-6 text-[#525866]">Add something you love and it will wait for you here.</p>
        <Link href="/search" className="mt-2 rounded-full bg-[#89122e] px-6 py-4 text-base font-medium text-white hover:bg-[#750d2e]">
          Browse all products
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-start gap-5 lg:flex-row">
      <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
        {/* Free delivery */}
        <div className="flex flex-col gap-2.5 rounded-2xl bg-[#fdf1f4] px-5 py-4">
          <div className="flex flex-wrap items-center gap-2.5 tracking-[-0.1px]">
            <Truck size={20} variant="Linear" color="#750d2e" />
            <p className="min-w-0 flex-1 text-base leading-6 text-[#181b25]">
              {remaining > 0 ? (
                <>
                  Add <span className="font-medium text-[#750d2e]">{bdt(remaining)}</span> more for free delivery inside Dhaka
                </>
              ) : (
                "You’ve unlocked free delivery inside Dhaka"
              )}
            </p>
            <span className="text-sm font-medium leading-5 text-[#525866]">
              {bdt(subtotal)} / {bdt(FREE_DELIVERY_MIN)}
            </span>
          </div>
          <span className="h-1.5 w-full overflow-hidden rounded-[3px] bg-white">
            <span className="block h-1.5 rounded-[3px] bg-[#89122e] transition-[width]" style={{ width: `${Math.min(1, subtotal / FREE_DELIVERY_MIN) * 100}%` }} />
          </span>
        </div>

        {/* Items */}
        <ul className="flex flex-col rounded-[20px] border border-[#e1e4ea] px-4 py-2 md:px-6">
          {cart.map((l, i) => (
            <li key={l.slug} className={`flex flex-wrap items-center gap-4 py-5 md:flex-nowrap md:gap-5 ${i ? "border-t border-[#f2f5f8]" : ""}`}>
              <Link href={`/product/${l.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-[14px] bg-[#f2f5f8] md:size-24">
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
                  <button type="button" onClick={() => removeFromCart(l.slug)} className="underline underline-offset-2 hover:text-[#d54033]">
                    Remove
                  </button>
                </div>
              </div>
              <div className="flex items-center rounded-full border border-[#e1e4ea]">
                <button type="button" aria-label={`Decrease ${l.name}`} onClick={() => setCartQty(l.slug, l.qty - 1)} className="flex size-10 items-center justify-center text-lg font-medium text-[#717784] hover:text-[#181b25]">
                  −
                </button>
                <span aria-live="polite" className="flex size-10 items-center justify-center text-base font-medium text-[#181b25]">
                  {l.qty}
                </span>
                <button
                  type="button"
                  aria-label={`Increase ${l.name}`}
                  disabled={l.qty >= 20}
                  onClick={() => setCartQty(l.slug, l.qty + 1)}
                  className="flex size-10 items-center justify-center text-lg font-medium text-[#717784] hover:text-[#181b25] disabled:opacity-30"
                >
                  +
                </button>
              </div>
              <div className="ml-auto flex w-24 flex-col items-end gap-0.5 whitespace-nowrap tracking-[-0.1px]">
                <span className="text-lg font-medium leading-7 text-[#181b25]">{bdt(l.price * l.qty)}</span>
                {l.qty > 1 ? (
                  <span className="text-xs leading-4 text-[#717784]">{bdt(l.price)} each</span>
                ) : (
                  l.compareAt && l.compareAt > l.price && <s className="text-sm leading-5 text-[#717784]">{bdt(l.compareAt)}</s>
                )}
              </div>
            </li>
          ))}
        </ul>

        {/* Gift box */}
        {giftBox && giftBox.price !== null && !inCart.has(giftBox.slug) && (
          <div className="flex flex-wrap items-center gap-4 rounded-[20px] border border-dashed border-[#e1e4ea] p-4">
            <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#f2f5f8]">
              {giftBox.image && <Image src={giftBox.image} alt="" fill sizes="64px" className="object-cover" />}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1 tracking-[-0.1px]">
              <p className="text-base font-medium leading-6 text-[#181b25]">Sending it as a gift?</p>
              <p className="text-sm leading-5 text-[#525866]">Add our signature gift box · {bdt(giftBox.price)}</p>
            </div>
            <button
              type="button"
              onClick={() => addSuggestion(giftBox)}
              className="rounded-full border border-[#e1e4ea] bg-white px-4 py-3 text-sm font-medium text-[#181b25] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)] hover:bg-[#f5f7fa]"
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
                  <Link href={`/product/${p.slug}`} className="relative size-16 shrink-0 overflow-hidden rounded-[10px] bg-white">
                    {p.image && <Image src={p.image} alt={p.name} fill sizes="64px" className="object-cover" />}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5 font-medium tracking-[-0.1px]">
                    <Link href={`/product/${p.slug}`} className="line-clamp-2 text-sm leading-5 text-[#181b25]">
                      {p.name}
                    </Link>
                    <div className="flex items-center justify-between text-sm leading-5">
                      <span className="text-[#750d2e]">{bdt(p.price!)}</span>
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

      {/* Summary */}
      <aside className="flex w-full shrink-0 flex-col gap-2 rounded-3xl bg-[#f2f5f8] p-2 lg:sticky lg:top-24 lg:w-[460px]">
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white">
            <Location size={20} variant="Linear" color="#89122e" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 tracking-[-0.1px]">
            <p className="text-base font-medium leading-6 text-[#181b25]">Delivering to</p>
            <p className="text-sm leading-5 text-[#525866]">{ZONES[zone].label} · {bdt(fee)} delivery</p>
          </div>
          <button
            type="button"
            onClick={() => setZone((z) => (z === "inside" ? "outside" : "inside"))}
            className="text-sm font-medium leading-5 text-[#181b25] underline underline-offset-2"
          >
            Change
          </button>
        </div>

        <div className="flex flex-col gap-[18px] rounded-[20px] bg-white p-6">
          <p className="text-xl font-medium leading-[30px] tracking-[-0.1px] text-[#181b25]">Order summary</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (code.trim()) setCodeSaved(code.trim().toUpperCase());
            }}
            className="flex items-center gap-2 rounded-full border border-[#e1e4ea] py-1.5 pl-4 pr-1.5"
          >
            <Money size={18} variant="Linear" color="#717784" />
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
                className="h-8 rounded-full border border-[#e1e4ea] px-2.5 text-xs font-medium text-[#181b25]"
              >
                Remove
              </button>
            ) : (
              <button type="submit" className="h-8 rounded-full border border-[#e1e4ea] bg-white px-2.5 text-xs font-medium text-[#181b25] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)]">
                Apply
              </button>
            )}
          </form>
          {codeSaved && <p className="-mt-2 text-xs leading-4 text-[#525866]">We’ll check {codeSaved} and apply it at checkout.</p>}
          <div className="h-px w-full bg-[#f2f5f8]" />
          <dl className="flex flex-col gap-[18px] text-base leading-6 tracking-[-0.1px]">
            <div className="flex justify-between">
              <dt className="text-[#525866]">Subtotal ({count} {count === 1 ? "item" : "items"})</dt>
              <dd className="font-medium text-[#181b25]">{bdt(subtotal)}</dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between">
                <dt className="text-[#525866]">You save</dt>
                <dd className="font-medium text-[#1d4b03]">−{bdt(savings)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#525866]">Delivery · {ZONES[zone].label}</dt>
              <dd className="font-medium text-[#181b25]">{bdt(fee)}</dd>
            </div>
          </dl>
          <div className="h-px w-full bg-[#f2f5f8]" />
          <div className="flex items-center justify-between font-medium tracking-[-0.1px] text-[#181b25]">
            <span className="text-xl leading-[30px]">Total</span>
            <span className="text-2xl leading-8">{bdt(total)}</span>
          </div>
          {usable > 0 && (
            <p className="flex items-center gap-2.5 rounded-xl bg-[#fdf1f4] px-3.5 py-3 text-sm font-medium leading-5 tracking-[-0.1px] text-[#750d2e]">
              <Award size={18} variant="Linear" color="currentColor" className="shrink-0" />
              You have {balance.toLocaleString("en-US")} points — use up to {bdt(usable)} at checkout
            </p>
          )}
          <Link
            href={checkoutHref}
            className="flex items-center justify-center gap-2 rounded-full bg-[#89122e] px-5 py-4 text-base font-medium leading-6 tracking-[-0.1px] text-white transition-colors hover:bg-[#750d2e]"
          >
            Proceed to checkout
            <ArrowRight2 size={20} variant="Linear" color="currentColor" />
          </Link>
        </div>

        <ul className="flex flex-col gap-2.5 px-4 pb-3 pt-2 text-sm leading-5 tracking-[-0.1px] text-[#525866]">
          <li className="flex items-center gap-2">
            <Money size={16} variant="Linear" color="currentColor" />
            Cash on delivery, bKash, Nagad or card
          </li>
          <li className="flex items-center gap-2">
            <CallCalling size={16} variant="Linear" color="currentColor" />
            We call to confirm every order before dispatch
          </li>
          <li className="flex items-center gap-2">
            <Refresh2 size={16} variant="Linear" color="currentColor" />
            7-day easy returns
          </li>
        </ul>
      </aside>
    </div>
  );
}
