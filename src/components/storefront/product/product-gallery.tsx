"use client";

import { useState } from "react";
import Image from "next/image";
import { BagHappy } from "@/lib/iconsax";

/** Figma "Gallery" (4380:11508): 600×715 main image, save pill, counter and four thumbs. */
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
  const current = images[index];

  return (
    <div className="flex w-full flex-col gap-3 lg:sticky lg:top-24 lg:w-[min(520px,42vw)] lg:shrink-0 lg:self-start">
      <div className="relative aspect-square w-full overflow-hidden rounded-[24px] bg-[#f2f5f8] lg:aspect-auto lg:h-[min(520px,calc(100vh-300px))] lg:min-h-[380px]">
        {current ? (
          <Image
            key={current}
            src={current}
            alt={alts[index] || (images.length > 1 ? `${name}, image ${index + 1} of ${images.length}` : name)}
            fill
            priority={index === 0}
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-[#cacfd8]">
            <BagHappy size={72} variant="Linear" />
          </span>
        )}
        {savePct > 0 && (
          <span className="absolute left-5 top-5 rounded-full bg-[#89122e] px-3.5 py-1 text-base font-medium leading-6 tracking-[-0.1px] text-white md:px-[18px] md:py-[7px] md:text-[22px] md:leading-[30px]">
            Save {savePct}%
          </span>
        )}
        {images.length > 1 && (
          <span className="absolute bottom-5 right-5 rounded-full bg-black/40 px-3.5 py-1 text-base font-medium leading-[22px] tracking-[-0.1px] text-white">
            {index + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.slice(0, 4).map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`ছবি ${i + 1}`}
              aria-current={i === index}
              className={`relative h-[72px] overflow-hidden rounded-[16px] bg-[#f2f5f8] transition-opacity sm:h-[80px] sm:rounded-[20px] ${
                i === index ? "border-2 border-[#89122e]" : "opacity-85 hover:opacity-100"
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
