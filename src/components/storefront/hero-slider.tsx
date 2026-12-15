"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "@/lib/iconsax";
import { cn } from "@/lib/cn";
import type { HeroSlide } from "@/lib/storefront/hero-slides";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const bn = (n: number) => String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

/**
 * Homepage hero slider.
 * Motion: slides cross-fade; the incoming text rises in line by line; a photo slide
 * zooms out slowly, a cutout slide drifts in from the right. The bar under the active
 * slide fills while it is on screen and moves to the next slide when full.
 * Autoplay pauses on hover, on keyboard focus, when the tab is hidden, with the
 * pause button, and never starts for people who ask their device for reduced motion.
 * Touch: swipe left or right. Keyboard: arrow keys inside the slider.
 */
export function HeroSlider({ slides, intervalMs }: { slides: HeroSlide[]; intervalMs: number }) {
  const count = slides.length;
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0); // restarts the progress bar when a slide is picked again
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const pointerX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const vis = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", vis);
    return () => {
      mq.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  const go = useCallback(
    (i: number) => {
      setActive(((i % count) + count) % count);
      setCycle((c) => c + 1);
    },
    [count],
  );
  const next = useCallback(() => go(active + 1), [go, active]);
  const prev = useCallback(() => go(active - 1), [go, active]);

  const autoplay = count > 1 && !reduced;
  const running = autoplay && !userPaused && !hovered && !focused && !hidden;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="মিকাত হাইলাইটস"
      className="relative isolate grid w-full touch-pan-y overflow-hidden bg-[var(--color-primary-50,#fff5f0)]"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setHovered(false);
      }}
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (count < 2) return;
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") pointerX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (pointerX.current === null || count < 2) return;
        const dx = e.clientX - pointerX.current;
        pointerX.current = null;
        if (Math.abs(dx) > 50) {
          if (dx < 0) next();
          else prev();
        }
      }}
      onPointerCancel={() => {
        pointerX.current = null;
      }}
    >
      {/* Background wave (Figma Vector 22), shared by every slide */}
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

      {slides.map((s, i) => (
        <Slide key={i} slide={s} index={i} count={count} active={i === active} />
      ))}

      {count > 1 && (
        <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 lg:bottom-9">
          <div className="flex items-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`স্লাইড ${bn(i + 1)}`}
                aria-current={i === active ? "true" : undefined}
                className="group relative flex h-6 items-center"
              >
                <span className="relative block h-[2px] w-16 overflow-hidden bg-[#750d2f]/20 sm:w-28 lg:w-[190px]">
                  <span
                    key={i === active ? `${active}-${cycle}` : `idle-${i}`}
                    onAnimationEnd={i === active ? next : undefined}
                    className={cn(
                      "absolute inset-0 origin-left bg-[#750d2f]",
                      i < active && "scale-x-100",
                      i > active && "scale-x-0",
                      i === active && (autoplay ? "scale-x-0" : "scale-x-100"),
                    )}
                    style={
                      i === active && autoplay
                        ? {
                            animation: `heroProgress ${intervalMs}ms linear forwards`,
                            animationPlayState: running ? "running" : "paused",
                          }
                        : undefined
                    }
                  />
                </span>
              </button>
            ))}
          </div>
          {autoplay && (
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? "স্লাইড চালু করুন" : "স্লাইড থামান"}
              className="flex size-8 items-center justify-center rounded-full text-[#750d2f] hover:bg-[#750d2f]/10"
            >
              {userPaused ? (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                  <path d="M3.5 2.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L4.4 1.7a.6.6 0 0 0-.9.5Z" fill="currentColor" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                  <rect x="3" y="2" width="2.6" height="10" rx="1" fill="currentColor" />
                  <rect x="8.4" y="2" width="2.6" height="10" rx="1" fill="currentColor" />
                </svg>
              )}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function Slide({ slide, index, count, active }: { slide: HeroSlide; index: number; count: number; active: boolean }) {
  const lines = slide.heading.split("\n");
  const Heading = index === 0 ? "h1" : "h2";
  const photo = slide.layout === "photo";
  // Text rises in one line after another on the incoming slide.
  const rise = (step: number) => ({
    className: cn(
      "transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
      active ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
    ),
    style: { transitionDelay: active ? `${250 + step * 120}ms` : "0ms" },
  });

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${bn(index + 1)} / ${bn(count)}`}
      aria-hidden={!active}
      inert={!active}
      className={cn(
        "relative px-5 pt-8 transition-opacity duration-[900ms] ease-in-out [grid-area:1/1] md:px-10 md:pt-12 lg:flex lg:min-h-[606px] lg:items-center lg:px-20 lg:py-[100px]",
        photo && "pb-14",
        active ? "z-10 opacity-100" : "z-0 opacity-0",
      )}
    >
      {photo ? (
        /* Wide photo behind the card, slow zoom out while on screen */
        <div className="pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden lg:block">
          <Image
            src={slide.image_url}
            alt={slide.image_alt}
            fill
            priority={index === 0}
            sizes="100vw"
            className={cn(
              "object-cover object-right transition-transform ease-out",
              active ? "scale-100 duration-[7000ms]" : "scale-[1.08] duration-0 delay-[900ms]",
            )}
          />
        </div>
      ) : (
        <>
          {/* Cutout photo on the right, drifts in from the right */}
          <div className="pointer-events-none absolute inset-y-0 left-[44%] hidden w-[56%] max-w-[806px] lg:block xl:left-[634px] xl:w-[806px]">
            <Image
              src={slide.image_url}
              alt={slide.image_alt}
              fill
              priority={index === 0}
              sizes="806px"
              className={cn(
                "object-contain object-bottom transition-[opacity,transform] duration-[1100ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                active ? "translate-x-0 opacity-100" : "translate-x-10 opacity-0",
              )}
            />
          </div>
          {/* Bottom fade into the next section */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[178px] bg-gradient-to-b from-[rgba(255,245,240,0)] to-[#fff5f0] lg:block"
          />
        </>
      )}

      <div className="relative z-10 flex w-full items-center">
        <div className="flex w-full flex-col items-start gap-[26px] overflow-hidden rounded-[32px] bg-white p-7 sm:p-10 md:rounded-[40px] lg:w-1/2 lg:rounded-[50px] lg:p-[60px]">
          <div className="flex w-full flex-col items-start gap-4">
            <Heading
              style={rise(0).style}
              className={cn(
                rise(0).className,
                "font-display text-[36px] font-medium leading-[1.2] tracking-[-0.72px] text-[#0c0a20] sm:text-[44px] sm:tracking-[-0.88px] lg:text-[56px] lg:tracking-[-1.12px]",
              )}
            >
              {lines.map((l, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {l}
                </span>
              ))}
            </Heading>
            <p style={rise(1).style} className={cn(rise(1).className, "text-lg leading-[28px] text-[#555463] lg:text-xl lg:leading-[30px]")}>
              {slide.subheading}
            </p>
          </div>
          <div {...rise(2)}>
            <Link
              href={slide.cta_href}
              className="inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#89122e] px-6 text-base font-medium text-white transition-colors hover:bg-[#750d2f]"
            >
              {slide.cta_label}
              <ArrowRight data-motion="slide" size={20} variant="Linear" />
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile / tablet photo, under the card */}
      <div className="relative -mx-5 mt-2 flex justify-center md:-mx-10 lg:hidden">
        {photo ? (
          <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden">
            <Image
              src={slide.image_url}
              alt=""
              aria-hidden
              fill
              sizes="100vw"
              className={cn(
                "object-cover object-right transition-transform ease-out",
                active ? "scale-100 duration-[7000ms]" : "scale-[1.08] duration-0 delay-[900ms]",
              )}
            />
          </div>
        ) : (
          <>
            <div className="relative aspect-[806/606] w-full max-w-[560px]">
              <Image
                src={slide.image_url}
                alt=""
                aria-hidden
                fill
                priority={index === 0}
                sizes="(min-width: 768px) 560px, 100vw"
                className="object-contain object-bottom"
              />
            </div>
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-[rgba(255,245,240,0)] to-[#fff5f0]" />
          </>
        )}
      </div>
    </div>
  );
}
