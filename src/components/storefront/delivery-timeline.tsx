"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Home, ShoppingCart, Truck } from "@/lib/iconsax";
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
  const [inView, setInView] = useState(false);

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

  // Play once when the section scrolls into view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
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
      note: "ক্যাশ অন ডেলিভারি, পণ্য হাতে পেয়ে টাকা দিন",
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
      data-in-view={inView ? "true" : "false"}
      className="delivery-timeline flex w-full flex-col gap-10 bg-[#161616] px-5 py-12 text-white md:px-10 md:py-16 lg:flex-row lg:items-center lg:gap-16 lg:px-20 lg:py-20"
    >
      <div className="flex flex-col gap-4 lg:w-[38%]">
        <h2 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.28px] md:text-[28px]">
          আজকের অর্ডার,
          <br />
          কয়েক দিনেই আপনার হাতে
        </h2>
        <span className="h-px w-16 bg-[#b84050]" aria-hidden />
        <p className="text-base leading-[1.6] text-white/70">
          আজ অর্ডার করলে কবে হাতে পাবেন, নিচে আজকের তারিখ ধরে দেখানো হলো। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি, ডেলিভারি চার্জ ৳{bnNumber(rules.flatFee)}।
        </p>
      </div>

      <div className="relative flex-1">
        {/* Track with the truck: horizontal on wide screens, vertical on phones. */}
        <div className="pointer-events-none absolute left-[22px] top-[22px] h-[calc(100%-44px)] w-[2px] bg-white/15 md:left-[calc(100%/6)] md:right-[calc(100%/6)] md:top-[22px] md:h-[2px] md:w-auto" aria-hidden>
          <div className="delivery-track-fill absolute inset-0 bg-[#b84050]" />
          <div className="delivery-truck absolute flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#89122e] shadow-md">
            <Truck size={18} />
          </div>
        </div>

        <ol className="relative grid gap-8 md:grid-cols-3 md:gap-6">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <li key={s.title} className="delivery-step flex gap-4 md:flex-col md:items-center md:text-center" style={{ ["--step" as string]: i }}>
                <span className="delivery-step-dot relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#161616] text-white/60">
                  <Icon size={20} />
                </span>
                <div className="flex flex-col gap-1">
                  <p className="text-base font-medium leading-[1.4]">{s.title}</p>
                  {s.date !== undefined && (
                    <p className="text-lg font-medium leading-[1.4] text-[#f0c7cc]" aria-live="polite">
                      {s.date ?? <span className="inline-block h-5 w-28 animate-pulse rounded bg-white/10" />}
                    </p>
                  )}
                  {s.note && <p className="text-sm leading-[1.5] text-white/60">{s.note}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
