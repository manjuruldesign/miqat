"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft2, ArrowRight2, BagHappy } from "@/lib/iconsax";

/** Product gallery: swipeable slider with arrows, counter and a thumbnail row when there is more than one photo. */
export function ProductGallery({
  name,
  images,
  alts = [],
  savePct,
}: {
  name: string;
  images: string[];
  /** Admin alt text per image; falls back to a generated description. */
  alts?: (string | null)[];
  savePct: number;
}) {
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const many = images.length > 1;

  // Scroll the track to a slide; the track's scroll position drives the index (swipe works too).
  function go(i: number) {
    const n = (i + images.length) % images.length;
    const el = track.current;
    if (el) el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
    setIndex(n);
  }
  function onScroll() {
    const el = track.current;
    if (!el) return;
    const n = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    if (n !== index) setIndex(n);
  }

  return (
    <div className="flex w-full flex-col gap-3 lg:sticky lg:top-24 lg:w-[min(520px,42vw)] lg:shrink-0 lg:self-start">
      <div className="relative aspect-square w-full overflow-hidden rounded-[24px] bg-[#f2f5f8] lg:aspect-auto lg:h-[min(520px,calc(100vh-300px))] lg:min-h-[380px]">
        {images.length ? (
          <div
            ref={track}
            onScroll={onScroll}
            className="flex size-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-roledescription="carousel"
            aria-label={`${name} এর ছবি`}
          >
            {images.map((src, i) => (
              <div key={src + i} className="relative size-full shrink-0 snap-center" aria-roledescription="slide" aria-label={`${i + 1} / ${images.length}`}>
                <Image
                  src={src}
                  alt={alts[i] || (many ? `${name}, ছবি ${i + 1} / ${images.length}` : name)}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 520px, 100vw"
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
        {savePct > 0 && (
          <span className="absolute left-4 top-4 rounded-full bg-[#89122e] px-3.5 py-1 text-base font-medium leading-6 tracking-[-0.1px] text-white">
            {savePct}% ছাড়
          </span>
        )}
        {many && (
          <>
            <button type="button" onClick={() => go(index - 1)} aria-label="আগের ছবি" className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#181b25] shadow-sm transition-colors hover:bg-white">
              <ArrowLeft2 size={18} variant="Linear" color="currentColor" />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="পরের ছবি" className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#181b25] shadow-sm transition-colors hover:bg-white">
              <ArrowRight2 size={18} variant="Linear" color="currentColor" />
            </button>
            <span className="absolute bottom-4 right-4 rounded-full bg-black/40 px-3 py-0.5 text-sm font-medium leading-5 text-white">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {many && (
        <div className={`grid gap-2 ${images.length >= 4 ? "grid-cols-4" : images.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {images.slice(0, 4).map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => go(i)}
              aria-label={`ছবি ${i + 1}`}
              aria-current={i === index}
              className={`relative aspect-square w-full overflow-hidden rounded-[16px] bg-[#f2f5f8] transition-opacity ${
                i === index ? "ring-2 ring-[#89122e] ring-offset-1" : "opacity-80 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="130px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
