"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { addToCart, isViewerSignedIn, toggleWishlist, useBag } from "@/components/storefront/bag-store";
import { Add, Award, Heart, Minus, Money, Refresh2, Truck } from "@/lib/iconsax";
import { AddedToCartModal, ShareModal, type AddedItem } from "@/components/storefront/product/bag-modals";
import type { ProductDetail } from "@/lib/storefront/listing";

const bdt = (n: number) => `৳${n.toLocaleString("en-US")}`;

function Star({ filled }: { filled: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden className={filled ? "text-[#89122e]" : "text-[#e1e4ea]"}>
      <path fill="currentColor" d="M12 2.5l2.95 5.98 6.6.96-4.78 4.65 1.13 6.57L12 17.56l-5.9 3.1 1.13-6.57L2.45 9.44l6.6-.96L12 2.5z" />
    </svg>
  );
}

/** Figma "Info" (4380:11520): heading, price, size options, quantity, actions and delivery & trust rows. */
export function ProductPurchasePanel({
  product,
  subtitle,
  returnsNote,
  image,
  rating,
}: {
  product: ProductDetail;
  subtitle: string | null;
  returnsNote: string;
  image: string | null;
  rating: { average: number; count: number };
}) {
  const [added, setAdded] = useState<AddedItem | null>(null);
  const [sharing, setSharing] = useState(false);
  const router = useRouter();
  const { wishlist } = useBag();
  const firstInStock = product.variants.find((v) => v.inStock) ?? product.variants[0] ?? null;
  const [activeVariant, setActiveVariant] = useState(firstInStock?.id ?? null);
  const [quantity, setQuantity] = useState(1);

  const variant = product.variants.find((v) => v.id === activeVariant) ?? firstInStock;
  const price = variant?.price ?? null;
  const onSale = product.compareAtPrice !== null && price !== null && product.compareAtPrice > price;
  const inStock = Boolean(variant?.inStock);
  const points = price !== null ? Math.floor((price * quantity) / 100) : 0;
  const liked = wishlist.some((w) => w.slug === product.slug);
  const here = `/product/${product.slug}`;

  function onLike() {
    if (!isViewerSignedIn()) return router.push(`/login?next=${encodeURIComponent(here)}`);
    toggleWishlist({ slug: product.slug, name: product.name, price, compareAt: product.compareAtPrice, image });
  }

  function add(): boolean {
    if (!isViewerSignedIn()) {
      router.push(`/signup?next=${encodeURIComponent(here)}`);
      return false;
    }
    if (!variant || price === null) return false;
    const [base] = product.name.split(" · ");
    const label = variant.label && variant.label !== "Default" ? variant.label : "";
    addToCart({ slug: product.slug, name: base, variant: label, price, compareAt: product.compareAtPrice, image }, quantity);
    setAdded({ name: base, meta: label, qty: quantity, price, compareAt: product.compareAtPrice, image });
    return true;
  }

  function onAdd() {
    add();
  }

  function onBuyNow() {
    if (!isViewerSignedIn()) return router.push(`/signup?next=${encodeURIComponent(here)}`);
    if (!variant || price === null) return;
    const [base] = product.name.split(" · ");
    const label = variant.label && variant.label !== "Default" ? variant.label : "";
    addToCart({ slug: product.slug, name: base, variant: label, price, compareAt: product.compareAtPrice, image }, quantity);
    router.push("/checkout");
  }

  const showSizes = product.variants.length > 1 || (product.variants[0] && product.variants[0].label !== "Default");

  const trust = [
    { Icon: Truck, title: "Delivery in 2–4 days", text: "Inside Dhaka ৳70 · Outside Dhaka ৳130" },
    { Icon: Money, title: "Cash on delivery available", text: "Or pay with bKash, Nagad or card" },
    { Icon: Refresh2, title: "7-day easy returns", text: returnsNote },
    { Icon: Award, title: `Earn ${points} MIQAT points`, text: "On this order when you’re a member" },
  ];

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 overflow-hidden rounded-[32px] border border-[#f2f5f8] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,#fff5f0_57.75%),linear-gradient(90deg,#fff_0%,#fff_100%)] p-2 md:rounded-[40px] lg:flex-1">
      <div className="flex flex-col gap-6 px-4 pt-5 md:px-8 md:pt-8">
        {/* Heading */}
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1 tracking-[-0.1px]">
              <h1 className="text-[26px] font-medium leading-[34px] text-[#181b25] md:text-[30px] md:leading-[38px]">{product.name}</h1>
              {subtitle && <p className="text-base leading-6 text-[#525866]">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={() => setSharing(true)}
              aria-label="Share this product"
              className="flex size-12 shrink-0 items-center justify-center rounded-full border border-[#e1e4ea] bg-white transition-colors hover:bg-[#f5f7fa] md:size-14"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- exact supplied SVG (Figma 4455:21098) */}
              <img src="/icons/share.svg" alt="" width={22} height={22} className="size-[22px]" />
            </button>
            <button
              type="button"
              onClick={onLike}
              aria-pressed={liked}
              aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
              className="flex size-12 shrink-0 items-center justify-center rounded-full border border-[#e1e4ea] bg-white text-[#181b25] transition-colors hover:text-[#89122e] md:size-14"
            >
              <Heart size={22} variant={liked ? "Bold" : "Linear"} className={liked ? "text-[#89122e]" : ""} />
            </button>
          </div>
          <a href="#reviews" className="flex items-center gap-2 text-sm tracking-[-0.1px]">
            <span className="flex gap-0.5">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} filled={i < Math.round(rating.average)} />
              ))}
            </span>
            {rating.count > 0 ? (
              <span className="leading-5 text-[#525866]">
                <span className="font-medium text-[#181b25]">{rating.average.toFixed(1)}</span> · {rating.count}{" "}
                {rating.count === 1 ? "review" : "reviews"}
              </span>
            ) : (
              <span className="leading-5 text-[#717784] underline-offset-2 hover:underline">No reviews yet · be the first</span>
            )}
          </a>
        </div>

        {/* Price */}
        <div className="flex items-center gap-3 tracking-[-0.1px]">
          <span className="text-[30px] font-medium leading-[38px] text-[#d54033]">
            {price !== null ? bdt(price) : "—"}
          </span>
          {onSale && <s className="text-lg leading-7 text-[#d54033] opacity-60">{bdt(product.compareAtPrice!)}</s>}
        </div>

        <div className="h-px w-full bg-[#f2f5f8]" />

        {/* Size */}
        {showSizes && (
          <div className="flex flex-col gap-2">
            <span className="text-sm leading-5 tracking-[-0.1px] text-[#717784]">Size:</span>
            <div role="radiogroup" aria-label="Size" className="flex gap-2.5">
              {product.variants.map((v) => {
                const on = v.id === variant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={!v.inStock}
                    onClick={() => setActiveVariant(v.id)}
                    className={`flex min-w-0 max-w-[184px] flex-1 flex-col items-center gap-0.5 rounded-[20px] bg-white px-3 py-2.5 font-medium tracking-[-0.1px] transition-colors disabled:cursor-not-allowed disabled:opacity-40 md:px-5 ${
                      on ? "border-[1.5px] border-[#89122e]" : "border border-[#e1e4ea] hover:border-[#cacfd8]"
                    }`}
                  >
                    <span className={`max-w-full truncate text-base leading-6 ${on ? "text-[#750d2e]" : "text-[#181b25]"}`}>{v.label}</span>
                    <span className={`text-xs leading-4 ${v.inStock ? "text-[#d54033]" : "text-[#717784]"}`}>{v.inStock ? bdt(v.price) : "Sold out"}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Purchase + trust */}
      <div className="flex flex-col gap-2 rounded-[28px] bg-white p-2 md:rounded-[40px]">
        <div className="flex flex-col gap-3 rounded-[32px] bg-white p-3 md:p-5">
          <div className="flex items-center justify-between rounded-full border border-[#e1e4ea] bg-white px-6 py-[18px] md:py-5">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="text-[#181b25] disabled:text-[#cacfd8]"
            >
              <Minus size={22} variant="Linear" />
            </button>
            <span aria-live="polite" className="text-base font-medium leading-6 tracking-[-0.1px] text-[#181b25]">
              {String(quantity).padStart(2, "0")}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= 20}
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              className="text-[#181b25] disabled:text-[#cacfd8]"
            >
              <Add size={22} variant="Linear" />
            </button>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              disabled={!inStock}
              onClick={onAdd}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#dc696e] bg-white px-5 py-4 text-base font-medium leading-6 tracking-[-0.1px] text-[#181b25] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#fff5f0] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Add size={20} variant="Linear" />
              Add to cart
            </button>
            {inStock ? (
              <button
                type="button"
                onClick={onBuyNow}
                className="flex flex-1 items-center justify-center rounded-full bg-[#89122e] px-5 py-4 text-base font-medium leading-6 tracking-[-0.1px] text-white transition-colors hover:bg-[#750d2e]"
              >
                Buy now
              </button>
            ) : (
              <span className="flex flex-1 items-center justify-center rounded-full bg-[#89122e] px-5 py-4 text-base font-medium leading-6 text-white opacity-40">
                Sold out
              </span>
            )}
          </div>
        </div>

        <ul className="overflow-hidden rounded-[24px] bg-[#faf9f9] md:rounded-[32px]">
          {trust.map(({ Icon, title, text }, i) => (
            <li key={title} className={`flex items-center gap-3.5 px-5 py-3.5 ${i > 0 ? "border-t border-[#f2f5f8]" : ""}`}>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#89122e]">
                <Icon size={18} variant="Linear" />
              </span>
              <span className="flex min-w-0 flex-col font-medium tracking-[-0.1px]">
                <span className="text-sm leading-5 text-[#181b25]">{title}</span>
                <span className="text-xs leading-4 text-[#717784]">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      {added && <AddedToCartModal item={added} onClose={() => setAdded(null)} />}
      {sharing && (
        <ShareModal
          product={{ slug: product.slug, name: product.name, price, compareAt: product.compareAtPrice, image, rating: rating.average, reviews: rating.count }}
          onClose={() => setSharing(false)}
        />
      )}
    </div>
  );
}
