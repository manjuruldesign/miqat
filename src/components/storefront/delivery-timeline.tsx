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
const fmtDay = new Intl.DateTimeFormat("bn-BD", { weekday: "long", timeZone: "UTC" });
const fmtDate = new Intl.DateTimeFormat("bn-BD", { day: "numeric", timeZone: "UTC" });
/** "১৮ থেকে ২০ ডিসেম্বর" in one month, "৩০ ডিসেম্বর থেকে ২ জানুয়ারি" across two. */
const range = (a: Date, b: Date) => {
  if (a.getTime() === b.getTime()) return fmt.format(a);
  const sameMonth = a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear();
  return `${sameMonth ? fmtDate.format(a) : fmt.format(a)} থেকে ${fmt.format(b)}`;
};
const bnNumber = (n: number) => n.toLocaleString("bn-BD");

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
  const etaMin = Math.min(...rules.zones.map((z) => z.eta_min));
  const etaMax = Math.max(...rules.zones.map((z) => z.eta_max));
  const doorstep = today ? range(addDays(today, etaMin), addDays(today, etaMax)) : null;

  const steps = [
    {
      icon: ShoppingCart,
      title: "আজ অর্ডার করুন",
      date: today ? `${fmtDay.format(today)}, ${fmt.format(today)}` : null,
      note: "পণ্য হাতে পেয়ে টাকা দিন",
    },
    {
      icon: Box,
      title: "প্যাক করে courier-এ",
      date: packed ? fmt.format(packed) : null,
      note: "যত্নে প্যাক করে পাঠানো হবে",
    },
    {
      icon: Home,
      title: "আপনার দরজায়",
      date: doorstep,
      note: "সারা বাংলাদেশে পৌঁছে দেওয়া হবে",
    },
  ];

  return (
    <section
      ref={ref}
      className="delivery-timeline flex w-full flex-col gap-10 bg-[#161616] px-5 py-12 text-white md:px-10 md:py-16 lg:flex-row lg:items-center lg:gap-16 lg:px-20 lg:py-20"
    >
      <div className="flex flex-col gap-3 lg:w-[38%]">
        <h2 className="font-display text-[26px] font-medium leading-[1.45] text-white md:text-[32px]">
          আজকের অর্ডার,
          <br />
          কয়েক দিনেই আপনার হাতে
        </h2>
        <p className="max-w-[460px] text-base leading-[1.7] text-white/60">
          আজ অর্ডার করলে কবে হাতে পাবেন, নিচে আজকের তারিখ ধরে দেখানো হলো। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি, ডেলিভারি চার্জ ৳{bnNumber(rules.flatFee)}।
        </p>
      </div>

      <div className="relative flex-1">
        {/* The road: a dashed line from the first step to the last (above the steps on wide screens,
            down the left on phones). The travelled part turns brand red; the truck rides on --p (0 to 1). */}
        <div className="delivery-road pointer-events-none absolute left-[22px] top-[22px] bottom-[60px] w-[2px] md:bottom-auto md:left-[calc(100%/6)] md:right-[calc(100%/6)] md:top-[14px] md:h-[2px] md:w-auto" aria-hidden>
          <div className="delivery-dash absolute inset-0" />
          <div className="delivery-dash delivery-dash-done absolute inset-0" />
          <div className="delivery-truck-rail absolute inset-0">
            <span className="delivery-truck absolute">
              <TruckMark />
            </span>
          </div>
        </div>

        <ol className="relative grid gap-10 pl-16 md:grid-cols-3 md:gap-6 md:pl-0 md:pt-14">
          {steps.map((s, i) => {
            const Icon = s.icon;
            const on = i < lit;
            return (
              <li key={s.title} data-lit={on ? "true" : "false"} className="delivery-step flex flex-col gap-4 md:items-center md:text-center">
                <span className="delivery-step-dot flex size-12 shrink-0 items-center justify-center rounded-full border">
                  <Icon size={20} />
                </span>
                <div className="flex flex-col md:items-center">
                  <p className="delivery-step-title text-sm font-medium leading-[1.5]">{s.title}</p>
                  <p className="delivery-step-date mt-1 text-[20px] font-medium leading-[1.4] md:text-[22px]" aria-live="polite">
                    {s.date ?? <span className="inline-block h-5 w-28 animate-pulse rounded bg-white/10" />}
                  </p>
                  {s.note && <p className="delivery-step-note mt-2 max-w-[220px] text-[13px] leading-[1.55]">{s.note}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
