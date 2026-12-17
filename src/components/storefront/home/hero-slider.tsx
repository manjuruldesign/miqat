"use client";

import { useEffect, useState } from "react";
import { BannerButton, BannerCard, BannerFrame } from "./banner-frame";

/** The six hero banners from the Figma homepage. The gift box banner comes first. */
const SLIDES = [
  { name: "giftbox", heading: "Every gift\nis ready to give", sub: "Every watch arrives in our black signature box, ready to hand over.", cta: "Grab your watch", href: "/category/watches", alt: "A MIQAT watch in the black signature box" },
  { name: "genuine", heading: "Genuine brands,\nat a fair price", sub: "Genuine Poedagar and Lauriet watches, checked by hand and shipped from Khulna.", cta: "Shop watches", href: "/category/watches", alt: "A steel watch resting on a rock under an open sky" },
  { name: "eid", heading: "For Eid,\na gift that lasts", sub: "A genuine watch in our signature box, wrapped by hand for Eid.", cta: "Shop Eid gifts", href: "/category/watches", alt: "A watch in the MIQAT box with Eid lanterns" },
  { name: "corporate-hero", heading: "Gifts your team\nwill keep wearing", sub: "Bulk orders in branded boxes, delivered to your office anywhere in Bangladesh.", cta: "Plan a team gift", href: "/corporate-gifts", alt: "A stack of MIQAT watch boxes for a team" },
  { name: "anniversary", heading: "Two wrists,\none day to mark", sub: "Pick his and hers styles from the same collection, in matching boxes.", cta: "Shop pairs", href: "/category/watches", alt: "Two watches side by side in matching MIQAT boxes" },
  { name: "checkpay", heading: "Pay only\nafter you check it", sub: "Cash on delivery across Bangladesh, check at the door, plus 12-month warranty.", cta: "Shop watches", href: "/category/watches", alt: "A watch being checked at the door before paying" },
];

const STAMPS = [
  { src: "/home/stamps/genuine.webp", alt: "Genuine brand" },
  { src: "/home/stamps/warranty.webp", alt: "12-month warranty" },
  { src: "/home/stamps/check.webp", alt: "Check before you pay" },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % SLIDES.length), 6500);
    return () => window.clearTimeout(t);
  }, [active, paused]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative w-full bg-[#eef3f7]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="grid w-full">
        {SLIDES.map((s, i) => (
          <div
            key={s.name}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${SLIDES.length}`}
            aria-hidden={i !== active}
            inert={i !== active}
            className={`col-start-1 row-start-1 transition-opacity duration-700 ${i === active ? "z-10 opacity-100" : "z-0 opacity-0"}`}
          >
            <BannerFrame
              name={s.name}
              alt={s.alt}
              priority={i === 0}
              overlay={
                s.name === "checkpay" ? (
                  <div aria-hidden className="pointer-events-none absolute right-4 top-4 flex gap-2 md:right-10 md:top-8 lg:right-20 lg:top-auto lg:bottom-24 lg:gap-4">
                    {STAMPS.map((st) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={st.src} src={st.src} alt="" className="size-16 md:size-24 lg:size-[132px]" />
                    ))}
                  </div>
                ) : null
              }
            >
              <BannerCard>
                <div className="flex flex-col gap-4 md:gap-5">
                  {i === 0 ? (
                    <h1 className="whitespace-pre-line font-display text-[32px] font-medium leading-[40px] tracking-[-0.02em] text-[#1e1d19] md:text-[44px] md:leading-[54px] lg:text-[52px] lg:leading-[62px]">{s.heading}</h1>
                  ) : (
                    <h2 className="whitespace-pre-line font-display text-[32px] font-medium leading-[40px] tracking-[-0.02em] text-[#1e1d19] md:text-[44px] md:leading-[54px] lg:text-[52px] lg:leading-[62px]">{s.heading}</h2>
                  )}
                  <p className="text-base leading-7 text-[#525866] md:text-lg md:leading-8 lg:text-xl lg:leading-[37px]">{s.sub}</p>
                </div>
                <BannerButton href={s.href} label={s.cta} />
              </BannerCard>
            </BannerFrame>
          </div>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center gap-2 px-4 lg:bottom-8">
        {SLIDES.map((s, i) => (
          <button
            key={s.name}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === active}
            onClick={() => setActive(i)}
            className="group flex h-6 w-10 items-center md:w-20 lg:w-[136px]"
          >
            <span className={`h-[2px] w-full rounded-full transition-colors ${i === active ? "bg-[#1e1d19]" : "bg-[#1e1d19]/25 group-hover:bg-[#1e1d19]/50"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
