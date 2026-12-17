import Link from "next/link";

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
  if (reviews.length === 0) return null;
  const shown = reviews.slice(0, 9);

  return (
    <section aria-labelledby="home-reviews-title" className="w-full bg-[linear-gradient(180deg,#fbffed_0%,#ffffff_100%)] px-5 py-14 md:px-10 md:py-20 lg:px-20 lg:py-24">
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
      </div>
    </section>
  );
}
