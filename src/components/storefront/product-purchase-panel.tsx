"use client";

import { StarRating } from "@/components/ui/star-rating";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { addToCart, isViewerSignedIn, toggleWishlist, useBag } from "@/components/storefront/bag-store";
import { Add, Heart, MessageText, Minus, Money, Refresh2, Truck } from "@/lib/iconsax";
import { AddedToCartModal, ShareModal, type AddedItem } from "@/components/storefront/product/bag-modals";
import type { ProductDetail } from "@/lib/storefront/listing";
import { useStoreConfig } from "@/components/storefront/store-config";

const bdt = (n: number) => `৳${n.toLocaleString("en-US")}`;


/** Figma "Info" (4380:11520): heading, price, size options, quantity, actions and delivery & trust rows. */
/* Figma quantity stepper buttons: 50px circles that fill brand maroon on hover. */
const stepBtn =
  "flex size-[46px] items-center justify-center rounded-full text-[#525866] transition-colors hover:bg-[#89122e] hover:text-white focus-visible:bg-[#89122e] focus-visible:text-white focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-transparent disabled:text-[#cacfd8]";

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
  const { business } = useStoreConfig();
  const { wishlist } = useBag();
  const firstInStock = product.variants.find((v) => v.inStock) ?? product.variants[0] ?? null;
  const [activeVariant, setActiveVariant] = useState(firstInStock?.id ?? null);
  const [quantity, setQuantity] = useState(1);

  const variant = product.variants.find((v) => v.id === activeVariant) ?? firstInStock;
  const price = variant?.price ?? null;
  const onSale = product.compareAtPrice !== null && price !== null && product.compareAtPrice > price;
  const inStock = Boolean(variant?.inStock);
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

  const waNumber = (business.whatsapp || "+880 1848-302978").replace(/\D/g, "").replace(/^0/, "880");
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `আসসালামু আলাইকুম, আমি ${product.name.split(" · ")[0]} সম্পর্কে জানতে চাই`
  )}`;

  const showSizes = product.variants.length > 1 || (product.variants[0] && product.variants[0].label !== "Default");

  const trust = [
    { Icon: Truck, title: "২–৪ দিনে ডেলিভারি", text: "ঢাকার ভেতরে ৳70 · ঢাকার বাইরে ৳130" },
    { Icon: Money, title: "ক্যাশ অন ডেলিভারি", text: "অথবা বিকাশ, নগদ বা কার্ডে পেমেন্ট" },
    { Icon: Refresh2, title: "৭ দিনে সহজ রিটার্ন", text: returnsNote },
  ];

  return (
    <div className="flex w-full min-w-0 flex-col gap-6 overflow-hidden rounded-[40px] border border-[#f2f5f8] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,#fff5f0_57.75%),linear-gradient(90deg,#fff_0%,#fff_100%)] p-2 lg:flex-1">
      <div className="flex flex-col gap-6 px-4 pt-4 md:px-8 md:pt-8">
        {/* Heading — Figma 4541:33782 (mobile) / 4495:138783 (desktop actions) */}
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="flex flex-col gap-1 tracking-[-0.1px]">
              <h1 className="text-[30px] font-medium leading-[38px] text-[#181b25]">{product.name}</h1>
              {subtitle && <p className="text-base leading-6 text-[#525866]">{subtitle}</p>}
            </div>
            {/* Only shown once real reviews exist — no empty "be the first" row. */}
            {rating.count > 0 && (
              <a href="#reviews" className="flex items-center gap-2 text-sm tracking-[-0.1px]">
                <StarRating value={rating.average} size={20} gap={2} />
                <span className="leading-5 text-[#717784]">
                  <span className="font-medium text-[#181b25]">{rating.average.toFixed(1)}</span> · {rating.count}{" "}
                  টি রিভিউ
                </span>
              </a>
            )}
            <div className="flex flex-wrap items-center gap-x-3 tracking-[-0.1px]">
              <span className="text-[30px] font-medium leading-[38px] text-[#d54033]">{price !== null ? bdt(price) : "—"}</span>
              {onSale && <s className="text-lg leading-7 text-[#99a0ae]">{bdt(product.compareAtPrice!)}</s>}
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 md:flex-row">
            <button
              type="button"
              onClick={() => setSharing(true)}
              aria-label="শেয়ার করুন"
              className="flex size-14 items-center justify-center rounded-full border border-[#e1e4ea] bg-white transition-colors hover:bg-[#f5f7fa]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- exact supplied SVG (Figma 4455:21098) */}
              <img src="/icons/share.svg" alt="" width={22} height={22} className="size-[22px]" />
            </button>
            <button
              type="button"
              onClick={onLike}
              aria-pressed={liked}
              aria-label={liked ? "উইশলিস্ট থেকে সরান" : "উইশলিস্টে রাখুন"}
              className={`flex size-14 items-center justify-center rounded-full transition-colors ${
                liked ? "bg-[#89122e] text-white hover:bg-[#750d2e]" : "border border-[#e1e4ea] bg-white text-[#181b25] hover:text-[#89122e]"
              }`}
            >
              <Heart size={22} variant={liked ? "Bold" : "Linear"} color="currentColor" />
            </button>
          </div>
        </div>

        <div className="h-px w-full bg-[#f2f5f8]" />

        {/* Size */}
        {showSizes && (
          <div className="flex flex-col gap-2">
            <span className="text-sm leading-5 tracking-[-0.1px] text-[#717784]">সাইজ:</span>
            <div role="radiogroup" aria-label="Size" className="flex w-full gap-2.5">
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
                    className={`flex min-w-0 flex-1 flex-col md:max-w-[184px] items-center gap-0.5 rounded-[20px] bg-white px-3 py-2.5 font-medium tracking-[-0.1px] transition-colors disabled:cursor-not-allowed disabled:opacity-40 md:px-5 ${
                      on ? "border-[1.5px] border-[#89122e]" : "border border-[#e1e4ea] hover:border-[#cacfd8]"
                    }`}
                  >
                    <span className={`max-w-full truncate text-base leading-6 ${on ? "text-[#750d2e]" : "text-[#181b25]"}`}>{v.label}</span>
                    <span className={`text-xs leading-4 ${v.inStock ? "text-[#d54033]" : "text-[#717784]"}`}>{v.inStock ? bdt(v.price) : "স্টক শেষ"}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Purchase + trust */}
      <div className="flex flex-col gap-2 rounded-[40px] bg-white p-2">
        <div className="flex flex-col gap-3 rounded-[32px] bg-white p-5">
          {/* Quantity selector — Figma 4541:34051 (Default / Hover action) */}
          <div className="flex h-14 w-full items-center justify-between rounded-full border border-[#e1e4ea] bg-white p-1">
            <button
              type="button"
              aria-label="পরিমাণ কমান"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className={stepBtn}
            >
              <Minus size={22} variant="Linear" color="currentColor" />
            </button>
            <span aria-live="polite" className="text-base font-medium leading-6 tracking-[-0.1px] text-[#181b25]">
              {String(quantity).padStart(2, "0")}
            </span>
            <button
              type="button"
              aria-label="পরিমাণ বাড়ান"
              disabled={quantity >= 20}
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              className={stepBtn}
            >
              <Add size={22} variant="Linear" color="currentColor" />
            </button>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            {inStock ? (
              <button
                type="button"
                onClick={onBuyNow}
                className="flex flex-1 items-center justify-center rounded-full bg-[#89122e] h-14 whitespace-nowrap px-5 text-base font-medium leading-6 tracking-[-0.1px] text-white transition-colors hover:bg-[#750d2e]"
              >
                অর্ডার করুন
              </button>
            ) : (
              <span className="flex flex-1 items-center justify-center rounded-full bg-[#89122e] h-14 px-5 text-base font-medium leading-6 text-white opacity-40">
                স্টক শেষ
              </span>
            )}
            <button
              type="button"
              disabled={!inStock}
              onClick={onAdd}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#dc696e] bg-white h-14 whitespace-nowrap px-5 text-base font-medium leading-6 tracking-[-0.1px] text-[#181b25] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#fff5f0] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Add size={20} variant="Linear" />
              কার্টে যোগ করুন
            </button>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm leading-5 tracking-[-0.1px] text-[#525866] transition-colors hover:text-[#181b25]"
          >
            <MessageText size={16} variant="Linear" color="currentColor" />
            WhatsApp-এ জিজ্ঞেস করুন
          </a>
        </div>

        <ul className="overflow-hidden rounded-[32px] bg-[#f5f7fa]">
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
