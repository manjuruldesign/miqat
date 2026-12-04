"use client";

import { useState } from "react";
import {
  Add,
  Award,
  BagHappy,
  Heart,
  Minus,
  Moneys,
  Refresh2,
  Star1,
  Truck,
} from "iconsax-react";
import type { ProductDetail } from "@/lib/storefront/listing";
import { getRatingSignal } from "@/lib/storefront/merchandising";

function formatBDT(value: number) {
  return `৳${value.toLocaleString("en-US")}`;
}

const TABS = ["Details", "How to use", "Reviews"] as const;

export function ProductPurchasePanel({ product }: { product: ProductDetail }) {
  const [activeVariant, setActiveVariant] = useState(product.variants[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Details");

  const variant = product.variants.find((v) => v.id === activeVariant) ?? product.variants[0] ?? null;
  const price = variant?.price ?? null;
  const onSale = product.compareAtPrice !== null && price !== null && product.compareAtPrice > price;
  const discountPct =
    onSale && price !== null ? Math.round(((product.compareAtPrice! - price) / product.compareAtPrice!) * 100) : 0;
  const inStock = product.variants.some((v) => v.inStock);
  const { rating, reviewCount, soldCount } = getRatingSignal(product.slug);

  return (
    <div className="flex w-full max-w-[520px] flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          {onSale && (
            <span className="rounded-full bg-[var(--color-brand-background,#89122e)] px-3 py-1 text-xs font-medium text-white">
              Save {discountPct}%
            </span>
          )}
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              inStock
                ? "bg-[var(--color-background-secondary,#f5f7fa)] text-[#181b25]"
                : "bg-[#f5e9ea] text-[#89122e]"
            }`}
          >
            {inStock ? "In stock" : "Out of stock"}
          </span>
        </div>

        <h1 className="text-2xl font-medium tracking-[-0.3px] text-[#0c0a20]">{product.name}</h1>
        {product.categoryName && (
          <p className="text-sm text-[var(--color-text-tertiary,#717784)]">{product.categoryName}</p>
        )}

        <div className="flex items-center gap-2 text-sm">
          <div className="flex items-center gap-[2px]">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star1
                key={i}
                size={16}
                variant="Bold"
                className={i < Math.round(rating) ? "text-[#89122e]" : "text-[#e1e4ea]"}
              />
            ))}
          </div>
          <span className="font-medium text-[#0c0a20]">{rating}</span>
          <span className="text-[var(--color-text-tertiary,#717784)]">
            · {reviewCount} reviews · {soldCount} sold
          </span>
        </div>

        <div className="flex items-center gap-2 border-t border-[var(--color-border-subtle,#f2f5f8)] pt-4">
          <span className="text-2xl font-medium tracking-[-0.1px] text-[#0c0a20]">
            {price !== null ? formatBDT(price) : "—"}
          </span>
          {onSale && (
            <span className="text-base text-[#d54033] line-through">{formatBDT(product.compareAtPrice!)}</span>
          )}
        </div>
      </div>

      {product.variants.length > 1 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-[var(--color-text-tertiary,#717784)]">Size:</p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                disabled={!v.inStock}
                onClick={() => setActiveVariant(v.id)}
                className={`flex flex-col items-start gap-0.5 rounded-2xl border px-4 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  v.id === variant?.id
                    ? "border-[var(--color-brand-background,#89122e)] bg-[#fff5f0] text-[#0c0a20]"
                    : "border-[var(--color-border-default,#e1e4ea)] text-[#525866] hover:border-[#0c0a20]"
                }`}
              >
                <span className="text-sm font-medium">{v.label}</span>
                <span className="text-xs text-[var(--color-text-tertiary,#717784)]">{formatBDT(v.price)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="flex h-12 items-center gap-4 rounded-full border border-[var(--color-border-default,#e1e4ea)] px-4">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex size-6 items-center justify-center text-[#525866]"
          >
            <Minus size={16} variant="Linear" />
          </button>
          <span className="w-4 text-center text-sm font-medium text-[#0c0a20]">{quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => q + 1)}
            className="flex size-6 items-center justify-center text-[#525866]"
          >
            <Add size={16} variant="Linear" />
          </button>
        </div>
        <button
          type="button"
          disabled={!inStock}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--color-brand-background,#89122e)] px-6 text-sm font-medium text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
        >
          <BagHappy size={18} variant="Linear" />
          Add to bag
        </button>
        <button
          type="button"
          aria-label="Add to wishlist"
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-default,#e1e4ea)] text-[#0c0a20]"
        >
          <Heart size={20} variant="Linear" />
        </button>
      </div>
      <button
        type="button"
        disabled={!inStock}
        className="flex h-12 w-full items-center justify-center rounded-full border border-[#0c0a20] text-sm font-medium text-[#0c0a20] transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
      >
        Buy now
      </button>

      <div className="flex flex-col gap-4 rounded-[20px] bg-[var(--color-background-secondary,#f5f7fa)] p-5">
        <div className="flex items-center gap-3">
          <Truck size={20} variant="Linear" className="shrink-0 text-[#0c0a20]" />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#0c0a20]">Delivery in 2–4 days</span>
            <span className="text-xs text-[var(--color-text-tertiary,#717784)]">
              Inside Dhaka ৳70 · Outside Dhaka ৳130
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Moneys size={20} variant="Linear" className="shrink-0 text-[#0c0a20]" />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#0c0a20]">Cash on delivery available</span>
            <span className="text-xs text-[var(--color-text-tertiary,#717784)]">Or pay with bKash, Nagad or card</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Refresh2 size={20} variant="Linear" className="shrink-0 text-[#0c0a20]" />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#0c0a20]">7-day easy returns</span>
            <span className="text-xs text-[var(--color-text-tertiary,#717784)]">Unopened bottles, full refund</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Award size={20} variant="Linear" className="shrink-0 text-[#0c0a20]" />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#0c0a20]">Earn {Math.round((price ?? 0) / 100)} MIQAT points</span>
            <span className="text-xs text-[var(--color-text-tertiary,#717784)]">
              On this order when you&rsquo;re a member
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex gap-6 border-b border-[var(--color-border-subtle,#f2f5f8)]">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors ${
                tab === t
                  ? "border-[#0c0a20] text-[#0c0a20]"
                  : "border-transparent text-[var(--color-text-tertiary,#717784)]"
              }`}
            >
              {t === "Reviews" ? `Reviews (${reviewCount})` : t}
            </button>
          ))}
        </div>

        {tab === "Details" && (
          <div className="flex flex-col gap-3 text-sm leading-6 text-[var(--color-text-secondary,#525866)]">
            <p>{product.description ?? "No description yet for this product."}</p>
            <div className="flex flex-col gap-2 rounded-2xl bg-[var(--color-background-secondary,#f5f7fa)] p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-tertiary,#717784)]">Category</span>
                <span className="text-[#181b25]">{product.categoryName ?? "—"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--color-text-tertiary,#717784)]">Available sizes</span>
                <span className="text-[#181b25]">
                  {product.variants.length > 0 ? product.variants.map((v) => v.label).join(", ") : "—"}
                </span>
              </div>
            </div>
          </div>
        )}
        {tab === "How to use" && (
          <p className="text-sm leading-6 text-[var(--color-text-secondary,#525866)]">
            Dab a small amount onto pulse points — wrists, behind the ears, and the base of the throat. A
            little goes a long way; reapply after a few hours if needed.
          </p>
        )}
        {tab === "Reviews" && (
          <p className="text-sm leading-6 text-[var(--color-text-secondary,#525866)]">
            Customer reviews for this product aren&rsquo;t available yet.
          </p>
        )}
      </div>
    </div>
  );
}
