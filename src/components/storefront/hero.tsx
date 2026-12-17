"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "@/lib/iconsax";
import { DEFAULT_CONTENT, type HomepageContent } from "@/lib/content/types";

/**
 * Home hero — Figma "Section" 4333:13991 (1440 × 606).
 * Assets are the Figma exports: /home/hero-wave.svg (Vector 22) and
 * /home/hero-model.png (image 7, 806 × 606, transparent background).
 */
/**
 * Hero image slider: only the photo changes, everything else stays as is.
 * Image 1 is the photo set in Admin → Content → Homepage; images 2 and 3 are
 * placeholders until the real ones arrive (transparent PNG, 1612 × 1212, subject on the bottom edge).
 */
const HERO_EXTRA_IMAGES = ["/demo/hero-watch-2.png", "/demo/hero-watch-3.png"];
const HERO_SLIDE_MS = 5000;

export function Hero({ content = DEFAULT_CONTENT.homepage.hero }: { content?: HomepageContent["hero"] }) {
  const lines = content.heading.split("\n");
  const images = [content.image_url || "/demo/hero-watch-1.png", ...HERO_EXTRA_IMAGES];
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % images.length), HERO_SLIDE_MS);
    return () => clearInterval(id);
  }, [images.length]);
  return (
    <section className="relative isolate w-full overflow-hidden bg-[var(--color-primary-50,#fff5f0)] px-5 pt-8 md:px-10 md:pt-12 lg:flex lg:min-h-[606px] lg:items-center lg:px-20 lg:py-[100px]">
      {/* Background wave (Vector 22) */}
      <Image
        src="/home/hero-wave.svg"
        alt=""
        aria-hidden
        width={1440}
        height={558}
        priority
        unoptimized
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-auto w-[1440px] max-w-none -translate-x-1/2 lg:w-full"
      />

      {/* Model photo (image 7) — absolutely placed on desktop, stacked under the card below lg */}
      <div className="pointer-events-none absolute inset-y-0 left-[44%] hidden w-[56%] max-w-[806px] lg:block xl:left-[634px] xl:w-[806px]">
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === 0 ? content.image_alt : ""}
            aria-hidden={i !== active}
            fill
            priority={i === 0}
            sizes="806px"
            className={`object-contain object-bottom transition-opacity duration-700 ease-in-out ${i === active ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>
      {/* Bottom fade into the next section (Rectangle 10041) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[178px] bg-gradient-to-b from-[rgba(255,245,240,0)] to-[#fff5f0] lg:block"
      />

      <div className="relative z-10 flex w-full items-center">
        <div className="flex w-full flex-col items-start gap-[26px] overflow-hidden rounded-[32px] bg-white p-7 sm:p-10 md:rounded-[40px] lg:w-1/2 lg:rounded-[50px] lg:p-[60px]">
          <div className="flex w-full flex-col items-start gap-4">
            <h1 className="font-display text-[36px] font-medium leading-[1.2] tracking-[-0.72px] text-[#0c0a20] sm:text-[44px] sm:tracking-[-0.88px] lg:text-[56px] lg:tracking-[-1.12px]">
              {lines.map((l, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {l}
                </span>
              ))}
            </h1>
            <p className="text-lg leading-[28px] text-[#555463] lg:text-xl lg:leading-[30px]">
              {content.subheading}
            </p>
          </div>
          <Link
            href={content.cta_href || "/search"}
            className="inline-flex h-14 whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[#89122e] px-6 text-base font-medium text-white transition-colors hover:bg-[#750d2f]"
          >
            {content.cta_label}
            <ArrowRight data-motion="slide" size={20} variant="Linear" />
          </Link>
        </div>
      </div>

      {/* Mobile / tablet photo */}
      <div className="relative -mx-5 mt-2 flex justify-center md:-mx-10 lg:hidden">
        <div className="relative aspect-[806/606] w-full max-w-[560px]">
          {images.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              aria-hidden
              fill
              sizes="(min-width: 768px) 560px, 100vw"
              className={`object-contain object-bottom transition-opacity duration-700 ease-in-out ${i === active ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-[rgba(255,245,240,0)] to-[#fff5f0]" />
      </div>

      {/* Slider indicator */}
      <div
        aria-hidden
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 lg:bottom-9"
      >
        {images.map((src, i) => (
          <span
            key={src}
            className={`h-[2px] w-16 bg-[#750d2f] transition-opacity duration-700 sm:w-28 lg:w-[190px] ${i === active ? "" : "opacity-20"}`}
          />
        ))}
      </div>
    </section>
  );
}
