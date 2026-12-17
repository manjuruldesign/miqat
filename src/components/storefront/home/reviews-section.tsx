import Link from "next/link";
import { SHOW_SAMPLE_REVIEWS } from "@/lib/storefront/demo-watches";

export type HomeReview = { id: string; name: string; location: string | null; rating: number; body: string };

const STAMPS = [
  { src: "/home/stamps/genuine.webp", rotate: "-rotate-6" },
  { src: "/home/stamps/warranty.webp", rotate: "rotate-3" },
  { src: "/home/stamps/check.webp", rotate: "-rotate-3" },
];

/**
 * "What our customers say" (Figma node 4655:21411). Shows only approved reviews of watches from
 * Admin → Reviews, newest first. With no approved watch review the section is not shown at all.
 */
export function ReviewsSection({ reviews }: { reviews: HomeReview[] }) {
  // Demo previews show the design's sample review cards (never on the live site).
  const demo = SHOW_SAMPLE_REVIEWS;
  if (!demo && reviews.length === 0) return null;
  const shown = reviews.slice(0, 9);

  return (
    <section aria-labelledby="home-reviews-title" className={`w-full bg-[linear-gradient(180deg,#fbffed_0%,#ffffff_100%)] px-5 pt-14 md:px-10 md:pt-20 lg:px-20 lg:pt-24 ${demo ? "pb-0" : "pb-14 md:pb-20 lg:pb-24"}`}>
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-10 md:gap-14">
        <div className="flex flex-col items-center gap-6 text-center">
          <div aria-hidden className="flex items-center -space-x-3">
            {STAMPS.map((s) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={s.src} src={s.src} alt="" className={`size-20 md:size-24 ${s.rotate}`} />
            ))}
          </div>
          <h2 id="home-reviews-title" className="whitespace-pre-line font-display text-[28px] font-medium leading-[1.25] tracking-[-0.02em] text-[#1e1d19] md:text-[40px] lg:text-[48px] lg:leading-[1.18]">
            {"What our customers say\nafter opening a Miqat box at home"}
          </h2>
          <p className="max-w-[777px] text-base leading-[1.6] text-[#525866]">
            Short notes from buyers across Bangladesh about the watch, the black gift box, and checking it at the door before they paid a taka.
          </p>
          <Link href="/category/watches" className="inline-flex h-12 items-center rounded-full bg-[#1e1d19] px-6 text-base font-medium text-white transition-colors hover:bg-[#2c2b27]">
            Shop watches
          </Link>
        </div>

        {demo ? (
          <DemoReviewGrid />
        ) : (
        <ul className="w-full columns-1 gap-5 md:columns-2 lg:columns-3 lg:gap-6">
          {shown.map((r) => (
            <li key={r.id} className="mb-5 flex break-inside-avoid flex-col gap-5 rounded-[20px] border border-[#ebebeb] bg-white p-7 lg:mb-6">
              <p className="flex items-center gap-2 text-base text-[#525866]">
                <span aria-hidden className="text-[#ff7000]">{"★".repeat(r.rating)}</span>
                <span className="sr-only">{r.rating} out of 5</span>
              </p>
              <p className="text-[17px] leading-[1.5] text-[#525866]">{r.body}</p>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-[#1e1d19]">{r.name}</span>
                {r.location && <span className="text-xs font-medium text-[#717784]">{r.location}</span>}
              </div>
            </li>
          ))}
        </ul>
        )}
      </div>
    </section>
  );
}

/* ---------- Demo preview only: the sample review cards from the Figma design (node 4778:33877) ---------- */

type SampleReview = { name: string; place: string; quote: string; video?: boolean };

const SAMPLE_COLUMNS: SampleReview[][] = [
  [
    { name: "Sample customer name", place: "Dhaka, Bangladesh", quote: "The watch looks even better on the wrist, and the black box felt premium." },
    { name: "Sample customer full name", place: "Satkhira, Bangladesh", quote: "Clean design that works with office shirts and casual tees. I checked it at the door.", video: true },
    { name: "Sample customer name", place: "Chattogram, Bangladesh", quote: "Simple, classy and exactly what I wanted. The steel strap feels solid on the wrist." },
  ],
  [
    { name: "Sample customer name", place: "Sylhet, Bangladesh", quote: "I bought this as a gift for my brother. He loved it, and the box was ready." },
    { name: "Sample customer name", place: "Rajshahi, Bangladesh", quote: "It looks exactly like the photos on the site. Light on the wrist and nicely packed." },
    { name: "Sample customer name", place: "Barishal, Bangladesh", quote: "Cash on delivery made my first online watch order feel safe. It arrived well packed." },
  ],
  [
    { name: "Sample customer full name", place: "Satkhira, Bangladesh", quote: "I could open the box, check the watch, and only then pay the delivery rider.", video: true },
    { name: "Sample customer name", place: "Jashore, Bangladesh", quote: "Quality matches the price, and the watch matches the photos. Thanks to the Miqat team." },
    { name: "Sample customer name", place: "Rangpur, Bangladesh", quote: "Comfortable from day one and easy to wear all day. A great pick for my first watch." },
  ],
  [
    { name: "Sample customer name", place: "Mymensingh, Bangladesh", quote: "The look and finish feel premium, and the 12-month warranty gives me real peace of mind." },
    { name: "Sample customer name", place: "Cumilla, Bangladesh", quote: "A friend suggested Miqat, and the watch turned out better than I expected. Eye-catching." },
    { name: "Sample customer name", place: "Gazipur, Bangladesh", quote: "A new addition to my collection. The clean dial and premium feel won me over." },
  ],
];

const STAR_PATH = "M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z";

function SampleCard({ r }: { r: SampleReview }) {
  return (
    <li className="flex flex-col gap-2 rounded-[20px] bg-[#f3f3f3] p-2">
      <div className="flex h-11 items-center justify-between px-3">
        <span className="flex gap-1" aria-label="5 out of 5">
          {Array.from({ length: 5 }).map((_, i) => (
            <svg key={i} width="20" height="20" viewBox="0 0 20 20" aria-hidden>
              <path d={STAR_PATH} fill="#800039" />
            </svg>
          ))}
        </span>
        <span className="text-base text-[#525866]">4.9</span>
      </div>
      <div className={`flex h-[180px] items-center justify-center rounded-2xl ${r.video ? "bg-[#feb3d2]" : "bg-white"}`}>
        {r.video && (
          <span className="flex size-[68px] items-center justify-center rounded-full bg-white/25">
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
              <path d="M6 3.5v13l10.5-6.5L6 3.5z" fill="#800039" />
            </svg>
          </span>
        )}
      </div>
      <div className="flex flex-col gap-3 p-3">
        <p className="text-base leading-[26px] text-[#1e1d19]">{r.quote}</p>
        <div className="flex items-center gap-3">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden className="shrink-0 rounded-full">
            <rect width="32" height="32" fill="#800039" />
            <circle cx="16" cy="12.5" r="6.5" fill="#ffd9e8" />
            <ellipse cx="16" cy="31" rx="13" ry="9.5" fill="#ffd9e8" />
          </svg>
          <div className="flex min-w-0 flex-col">
            <span className="text-sm font-medium leading-[17px] text-[#1e1d19]">{r.name}</span>
            <span className="text-[11px] leading-[14px] text-[#525866]">{r.place}</span>
          </div>
        </div>
      </div>
    </li>
  );
}

function DemoReviewGrid() {
  return (
    <div className="relative w-full lg:-mt-[103px]">
      <div className="h-[640px] overflow-hidden md:h-[700px] lg:h-[746px]">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_COLUMNS.map((col, i) => (
            <ul
              key={i}
              className={`flex-col gap-6 ${i === 0 ? "flex" : i === 1 ? "hidden md:flex" : "hidden lg:flex"} ${i === 1 || i === 2 ? "lg:mt-28" : ""}`}
            >
              {col.map((r, j) => (
                <SampleCard key={j} r={r} />
              ))}
            </ul>
          ))}
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[280px] bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,#ffffff_85%)]" />
    </div>
  );
}
