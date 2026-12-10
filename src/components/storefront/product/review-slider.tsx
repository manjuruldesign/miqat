"use client";

import { useEffect, useState } from "react";
import { StarIcon, StarRating } from "@/components/ui/star-rating";
import { ArrowLeft2, ArrowRight2 } from "@/lib/iconsax";
import type { Review } from "@/lib/storefront/reviews";

export type SlideReview = Pick<Review, "id" | "name" | "location" | "rating" | "body" | "createdAt" | "verified">;

const date = (iso: string) => new Date(iso).toLocaleDateString("bn-BD-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });

/** Customer reviews under the buy box: auto-advances every 2 seconds, pauses on hover/focus. */
export function ReviewSlider({
  reviews,
  average,
  count,
  sold,
}: {
  reviews: SlideReview[];
  average: number;
  count: number;
  /** Units sold; leave out until there is a real number to show. */
  sold?: number;
}) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = reviews.length;

  useEffect(() => {
    if (n < 2 || paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 2000);
    return () => clearInterval(t);
  }, [n, paused]);

  if (!n) return null;
  return (
    <section
      aria-label="গ্রাহকদের রিভিউ"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="flex w-full flex-col gap-3 rounded-[32px] border border-[#f2f5f8] bg-white p-3 md:p-4"
    >
      <div className="flex items-center justify-between gap-3 pl-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-lg leading-7">
          <StarIcon size={22} />
          <span className="font-medium text-[#181b25]">{average.toFixed(1)}</span>
          <span className="text-[#717784]">· {count}টি রিভিউ</span>
          {sold ? <span className="text-[#717784]">· {sold}টি বিক্রি</span> : null}
        </div>
        {n > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            {[
              { label: "আগের রিভিউ", Icon: ArrowLeft2, step: -1 },
              { label: "পরের রিভিউ", Icon: ArrowRight2, step: 1 },
            ].map(({ label, Icon, step }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => setI((x) => (x + step + n) % n)}
                className="flex size-9 items-center justify-center rounded-full border border-[#e1e4ea] text-[#181b25] transition-colors hover:border-[#89122e] hover:text-[#89122e]"
              >
                <Icon size={16} variant="Linear" color="currentColor" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative overflow-hidden" aria-live={paused ? "polite" : "off"}>
        <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
          {reviews.map((r, k) => (
            <article key={r.id} aria-hidden={k !== i} className="flex w-full shrink-0 flex-col gap-2 rounded-[24px] bg-[#f9f9fa] px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#fdf1f4] text-base font-medium text-[#750d2e]">
                    {r.name.trim().charAt(0)}
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium leading-5 text-[#181b25]">
                      {r.name}
                      {r.verified && <span className="ml-1.5 text-xs font-normal text-[#1f7a4d]">✓ ভেরিফায়েড ক্রেতা</span>}
                    </span>
                    <span className="text-xs leading-4 text-[#717784]">{[r.location, date(r.createdAt)].filter(Boolean).join(" · ")}</span>
                  </div>
                </div>
                <StarRating value={r.rating} size={14} gap={1} />
              </div>
              <p className="line-clamp-3 text-sm leading-6 text-[#525866]">{r.body}</p>
            </article>
          ))}
        </div>
      </div>

    </section>
  );
}

/** Layout samples for previews only — never shown on the live site. */
export const SAMPLE_REVIEWS: SlideReview[] = [
  { id: "s1", name: "রাকিব হাসান", location: "খুলনা", rating: 5, verified: true, createdAt: "2026-12-02", body: "কাপড়ের মান খুবই ভালো, সেলাইও পরিপাটি। জুম্মায় পরে অনেক প্রশংসা পেয়েছি। ডেলিভারিও সময়মতো এসেছে।" },
  { id: "s2", name: "তানভীর আহমেদ", location: "ঢাকা", rating: 5, verified: true, createdAt: "2026-11-28", body: "ছবিতে যেমন দেখেছি ঠিক তেমনই পেয়েছি। প্যাকেজিং প্রিমিয়াম, উপহার দেওয়ার মতো।" },
  { id: "s3", name: "মাহমুদুল করিম", location: "চট্টগ্রাম", rating: 4, verified: true, createdAt: "2026-11-20", body: "সাইজ একদম ঠিক হয়েছে। রঙটা একটু গাঢ় মনে হয়েছে, তবে সব মিলিয়ে দামের তুলনায় খুব ভালো।" },
  { id: "s4", name: "সাইফুল ইসলাম", location: "রাজশাহী", rating: 5, verified: false, createdAt: "2026-11-14", body: "অর্ডারের আগে WhatsApp-এ প্রশ্ন করেছিলাম, খুব দ্রুত উত্তর দিয়েছে। পণ্য হাতে পেয়ে টাকা দিয়েছি, কোনো ঝামেলা হয়নি।" },
  { id: "s5", name: "আরিফুর রহমান", location: "সিলেট", rating: 5, verified: true, createdAt: "2026-11-05", body: "ঈদের জন্য নিয়েছিলাম, পরিবারের সবার পছন্দ হয়েছে। আবার অর্ডার করব ইনশাআল্লাহ।" },
];
