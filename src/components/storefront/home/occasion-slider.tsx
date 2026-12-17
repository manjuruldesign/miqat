"use client";

import { useEffect, useState } from "react";
import { BannerFrame } from "./banner-frame";
import { OfferCard } from "./offer-card";

/** Gift occasions from the Figma homepage, one banner at a time. Graduation shows first, as in the design. */
const SLIDES = [
  { name: "occ-graduation", badge: "Graduation gifting", heading: "Start the next\nchapter on time", sub: "A first good watch for the new graduate, wrapped and ready to give.", cta: "Shop graduation gifts", alt: "A watch in the MIQAT box beside a graduation cap" },
  { name: "occ-eid", badge: "Eid gifting", heading: "Eid gifts\nthat keep time", sub: "A genuine watch in our signature box, wrapped by hand for Eid morning.", cta: "Shop Eid gifts", alt: "A MIQAT box with dates and an Eid lantern" },
  { name: "occ-wedding", badge: "Wedding gifting", heading: "For the one\nwho said yes", sub: "A watch for the big day they will wear for years after it.", cta: "Shop wedding gifts", alt: "A MIQAT watch box with wedding flowers" },
  { name: "occ-anniversary", badge: "Anniversary gifting", heading: "Every year,\nstill on time", sub: "Mark another year together with a watch made for every day.", cta: "Shop anniversary gifts", alt: "A MIQAT watch box set for an anniversary" },
  { name: "occ-birthday", badge: "Birthday gifting", heading: "Another year,\na better watch", sub: "A birthday gift they will actually wear, packed in our signature box.", cta: "Shop birthday gifts", alt: "A MIQAT watch box with birthday wrapping" },
];

export function OccasionSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % SLIDES.length), 7000);
    return () => window.clearTimeout(t);
  }, [active, paused]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Gifts for every occasion"
      className="relative w-full bg-[#fdf1f4]"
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
            <BannerFrame name={s.name} alt={s.alt} height={640}>
              <OfferCard badge={s.badge} badgeTone="pink" heading={s.heading} sub={s.sub} cta={s.cta} href="/category/watches" />
            </BannerFrame>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center gap-2 lg:bottom-8">
        {SLIDES.map((s, i) => (
          <button key={s.name} type="button" aria-label={`Show ${s.badge.toLowerCase()}`} aria-current={i === active} onClick={() => setActive(i)} className="group flex h-6 w-10 items-center md:w-16 lg:w-24">
            <span className={`h-[2px] w-full rounded-full transition-colors ${i === active ? "bg-[#800039]" : "bg-[#800039]/25 group-hover:bg-[#800039]/50"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
