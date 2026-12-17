"use client";

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import Image from "next/image";
import { ArrowLeft2, ArrowRight2, BagHappy } from "@/lib/iconsax";

/** Product gallery: swipeable slider with arrows, counter and a thumbnail row when there is more than one photo. */
export function ProductGallery({
  name,
  images,
  alts = [],
  savePct,
  actions,
  variantImages = {},
}: {
  /** Variant id to the photo index that shows it; picking that option in the buy box jumps here. */
  variantImages?: Record<string, number>;
  /** Share + wishlist, floated on the photo on mobile only. */
  actions?: ReactNode;
  name: string;
  images: string[];
  /** Admin alt text per image; falls back to a generated description. */
  alts?: (string | null)[];
  savePct: number;
}) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const many = images.length > 1;

  // Crossfade to a slide (arrows, thumbnails, swipe and variant picks all come through here).
  function go(i: number) {
    setIndex((i + images.length) % images.length);
  }
  useEffect(() => {
    function onVariant(e: Event) {
      const i = variantImages[(e as CustomEvent<string>).detail];
      if (i !== undefined && i < images.length) go(i);
    }
    window.addEventListener("miqat:variant", onVariant);
    return () => window.removeEventListener("miqat:variant", onVariant);
  });
  function onTouchEnd(e: TouchEvent) {
    const start = touchX.current;
    touchX.current = null;
    if (start === null || !many) return;
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
  }

  return (
    <div className="flex w-full flex-col gap-3 lg:sticky lg:top-24 lg:w-[min(580px,44vw)] lg:shrink-0 lg:self-start">
      {/* Figma 4600:128721: 580×566 on desktop so the column lines up with the buy box + reviews. */}
      <div className="relative aspect-square w-full overflow-hidden rounded-[32px] bg-[#f9f9f9] lg:aspect-[580/566]">
        {images.length ? (
          <div
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={onTouchEnd}
            className="relative size-full"
            aria-roledescription="carousel"
            aria-label={`Photos of ${name}`}
          >
            {images.map((src, i) => (
              <div
                key={src + i}
                className={`absolute inset-0 transition-[opacity,transform] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  i === index ? "z-[1] scale-100 opacity-100" : "pointer-events-none scale-[1.03] opacity-0"
                }`}
                aria-roledescription="slide"
                aria-hidden={i !== index}
                aria-label={`${i + 1} / ${images.length}`}
              >
                <Image
                  src={src}
                  alt={alts[i] || (many ? `${name}, photo ${i + 1} of ${images.length}` : name)}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 580px, 100vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        ) : (
          <span className="flex size-full items-center justify-center text-[#cacfd8]">
            <BagHappy size={72} variant="Linear" />
          </span>
        )}
        {actions && <div className="absolute right-3 top-3 z-10 lg:hidden">{actions}</div>}
        {savePct > 0 && (
          <span className="absolute left-4 top-4 rounded-full bg-[#89122e] px-3.5 py-1 text-base font-medium leading-6 tracking-[-0.1px] text-white">
            {savePct}% off
          </span>
        )}
        {many && (
          <>
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous photo" className="left-4 absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-black/5 bg-white text-[#181b25] shadow-[0_4px_16px_rgba(0,0,0,0.12)] outline-none transition-[transform,background-color] duration-200 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-[#89122e] focus-visible:ring-offset-2">
              <ArrowLeft2 size={18} variant="Linear" color="currentColor" />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next photo" className="right-4 absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-black/5 bg-white text-[#181b25] shadow-[0_4px_16px_rgba(0,0,0,0.12)] outline-none transition-[transform,background-color] duration-200 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-[#89122e] focus-visible:ring-offset-2">
              <ArrowRight2 size={18} variant="Linear" color="currentColor" />
            </button>
          </>
        )}
      </div>

      {many && (
        <div className={`grid gap-[13px] ${images.length >= 4 ? "grid-cols-4" : images.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {images.slice(0, 4).map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Photo ${i + 1}`}
              aria-current={i === index}
              className={`relative aspect-[135/131] w-full overflow-hidden rounded-[22px] bg-[#f9f9f9] outline-none transition-[opacity,box-shadow] duration-300 focus-visible:ring-2 focus-visible:ring-[#89122e] ${
                i === index ? "ring-2 ring-[#89122e] ring-offset-1" : "opacity-80 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="150px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
