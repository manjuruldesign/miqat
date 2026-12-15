"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Home, ShoppingCart } from "@/lib/iconsax";
import { useDeliveryRules } from "@/components/storefront/store-config";

/**
 * Delivery timeline: dates are worked out in the visitor's browser, from the day they visit, in Dhaka time.
 * Delivery days come from Admin → Settings → Delivery: one estimate for the whole country (the widest range
 * across active zones), so this section always matches checkout and the bag.
 */
const TIME_ZONE = "Asia/Dhaka";
/** Days from order to handing the parcel to the courier. */
const PACK_DAYS = 1;
/** Weekdays the courier does not count (0 = Sunday … 5 = Friday). Empty for now; add 5 to skip Fridays. */
const SKIP_WEEKDAYS: number[] = [];
const STEP_COUNT = 3;
/** Smooth start and stop (ease-in-out cubic). */
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/**
 * One loop of the truck, in order: [from, to, ms]. from === to is a stop. Positions run 0 (step 1),
 * 0.5 (step 2), 1 (step 3). About 9 seconds in all.
 */
const LEGS: [number, number, number][] = [
  [0, 0.5, 2200], // step 1 to step 2
  [0.5, 0.5, 1000], // short stop at step 2
  [0.5, 1, 2200], // step 2 to step 3
  [1, 1, 1500], // stop at the door
  [1, 0, 1600], // back to step 1
  [0, 0, 700], // wait, then again
];
const CYCLE_MS = LEGS.reduce((sum, [, , ms]) => sum + ms, 0);
/** Truck position at a point in the loop, and whether it is driving back. */
function truckAt(ms: number): { p: number; back: boolean } {
  let t = ms;
  for (const [from, to, len] of LEGS) {
    if (t < len) return { p: from + (to - from) * ease(t / len), back: to < from };
    t -= len;
  }
  return { p: 0, back: false };
}

/** Small delivery truck, drawn for MIQAT: brand-red box, white cab, facing right. */
function TruckMark() {
  return (
    <svg width="44" height="26" viewBox="0 0 44 26" fill="none" aria-hidden>
      <rect x="1" y="2" width="26" height="16" rx="2" fill="#89122e" />
      <path d="M28 6h7.5a2 2 0 0 1 1.6.8l4.4 5.9a2 2 0 0 1 .5 1.3V18H28V6Z" fill="#fff" />
      <path d="M31 8.5h4l2.6 3.5H31V8.5Z" fill="#161616" />
      <circle cx="8" cy="20" r="3.6" fill="#161616" stroke="#fff" strokeWidth="2" />
      <circle cx="35" cy="20" r="3.6" fill="#161616" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

/** Today's date in Dhaka, as a UTC-noon Date so adding days never crosses a time-zone edge. */
function dhakaToday(): Date {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return new Date(Date.UTC(get("year"), get("month") - 1, get("day"), 12));
}

function addDays(from: Date, days: number): Date {
  const d = new Date(from);
  let left = days;
  while (left > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (!SKIP_WEEKDAYS.includes(d.getUTCDay())) left -= 1;
  }
  return d;
}

const fmt = new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", timeZone: "UTC" });
const bnNumber = (n: number) => n.toLocaleString("bn-BD");

/**
 * The same three dates as the homepage timeline (today, handed to the courier, at the door), for other
 * blocks such as the product page. Null until the visitor's device has worked out today.
 */
export function useDeliveryDates() {
  const rules = useDeliveryRules();
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setToday((prev) => {
      const next = dhakaToday();
      return prev && prev.getTime() === next.getTime() ? prev : next;
    });
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);
  const etaMax = Math.max(...rules.zones.map((z) => z.eta_max));
  return {
    today: today ? fmt.format(today) : null,
    packed: today ? fmt.format(addDays(today, PACK_DAYS)) : null,
    doorstep: today ? fmt.format(addDays(today, etaMax)) : null,
    flatFee: rules.flat ? bnNumber(rules.flatFee) : null,
  };
}

export function DeliveryTimeline() {
  const rules = useDeliveryRules();
  const ref = useRef<HTMLElement>(null);
  const [today, setToday] = useState<Date | null>(null);
  const [lit, setLit] = useState(0);

  // Real-time dates: set on the visitor's device, and refreshed each minute so they roll over at midnight.
  useEffect(() => {
    const tick = () => setToday((prev) => {
      const next = dhakaToday();
      return prev && prev.getTime() === next.getTime() ? prev : next;
    });
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Loops while the section is on screen, on one requestAnimationFrame clock (transform only):
  // step 1 to step 2, short stop, step 2 to step 3, stop at the door, drive back to step 1, wait, repeat.
  // Steps light up as the truck reaches them and go back to the first one on the return. Reduced motion:
  // the end state, no loop.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = false;
    let startedAt = 0;
    let pausedAt = 0;
    const frame = (now: number) => {
      const { p, back } = truckAt((now - startedAt) % CYCLE_MS);
      el.style.setProperty("--p", p.toFixed(4));
      el.dataset.back = back ? "true" : "false";
      const reached = back ? 1 : Math.min(STEP_COUNT, Math.floor(p * (STEP_COUNT - 1) + 0.02) + 1);
      setLit((prev) => (prev === reached ? prev : reached));
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running) return;
      running = true;
      if (reduce) {
        el.style.setProperty("--p", "1");
        setLit(STEP_COUNT);
        return;
      }
      // Resume where it stopped when the section scrolls back into view.
      startedAt = performance.now() - pausedAt;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (!running || reduce) return;
      running = false;
      pausedAt = (performance.now() - startedAt) % CYCLE_MS;
      cancelAnimationFrame(raf);
    };
    if (!("IntersectionObserver" in window)) {
      start();
      return stop;
    }
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0.4 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const packed = today ? addDays(today, PACK_DAYS) : null;
  // One estimate for all of Bangladesh, from Admin.
  const etaMax = Math.max(...rules.zones.map((z) => z.eta_max));
  const doorstep = today ? fmt.format(addDays(today, etaMax)) : null;

  const steps = [
    {
      icon: ShoppingCart,
      title: "আজ অর্ডার করুন",
      date: today ? fmt.format(today) : null,
    },
    {
      icon: Box,
      title: "প্যাক করে courier-এ",
      date: packed ? fmt.format(packed) : null,
    },
    {
      icon: Home,
      title: "আপনার দরজায়",
      date: doorstep,
    },
  ];

  return (
    <section
      ref={ref}
      className="delivery-timeline relative flex w-full flex-col justify-center gap-10 overflow-hidden px-5 py-12 text-white md:min-h-[520px] md:px-10 md:py-16 lg:min-h-[640px] lg:flex-row lg:items-center lg:gap-16 lg:px-20 lg:py-20"
    >
      <div className="relative flex flex-col gap-4 lg:w-[36%]">
        <span aria-hidden className="h-[2px] w-10 rounded-full bg-[#b08d57]" />
        <h2 className="font-display text-[26px] font-medium leading-[1.45] text-white md:text-[34px]">
          আজকের অর্ডার,
          <br />
          কয়েক দিনেই আপনার হাতে
        </h2>
        <p className="max-w-[440px] text-base leading-[1.7] text-white/60">
          আজ অর্ডার করলে কবে হাতে পাবেন, নিচে আজকের তারিখ ধরে দেখানো হলো। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি, ডেলিভারি চার্জ ৳{bnNumber(rules.flatFee)}।
        </p>
      </div>

      {/* The route card. The road runs through the three stop markers; the truck drives on it
          (left to right on wide screens, top to bottom on phones) and rides on --p (0 to 1). */}
      <div className="delivery-card relative flex-1 md:rounded-[28px] md:border md:border-white/10 md:px-8 md:py-10 lg:px-10 lg:py-12">
        <ol className="relative grid grid-rows-[112px_112px_auto] pl-[76px] md:grid-cols-3 md:grid-rows-none md:pl-0 md:pt-[52px]">
          <li aria-hidden className="delivery-road pointer-events-none absolute left-[27px] top-[28px] h-[224px] w-[2px] md:left-[calc(100%/6)] md:right-[calc(100%/6)] md:top-[59px] md:h-[2px] md:w-auto">
            <span className="delivery-dash absolute inset-0" />
            <span className="delivery-dash-done absolute inset-0" />
            <span className="delivery-truck-rail absolute inset-0">
              <span className="delivery-truck absolute">
                <TruckMark />
              </span>
            </span>
          </li>
          {steps.map((s, i) => {
            const Icon = s.icon;
            const state = i < lit - 1 ? "past" : i === lit - 1 ? "current" : "future";
            return (
              <li key={s.title} data-state={state} className="delivery-step relative flex flex-col md:items-center md:text-center">
                <span aria-hidden className="delivery-step-dot hidden size-4 rounded-full md:mb-7 md:block" />
                <div className="flex min-h-14 items-center md:min-h-0 md:flex-col md:items-center md:gap-4">
                  <span className="delivery-step-icon absolute -left-[76px] top-0 flex size-14 shrink-0 items-center justify-center rounded-full border md:static md:size-11 md:rounded-2xl">
                    <Icon size={20} />
                  </span>
                  <div className="flex flex-col md:items-center">
                    <p className="delivery-step-title text-[15px] font-medium leading-[1.5] md:text-sm">{s.title}</p>
                    <p className="delivery-step-date mt-1 font-display text-[22px] font-medium leading-[1.35] md:text-[26px] lg:text-[30px]" aria-live="polite">
                      {s.date ?? <span className="inline-block h-6 w-28 animate-pulse rounded bg-white/10" />}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
