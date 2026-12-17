/** Text block used on the occasion and corporate banners: badge, maroon heading, sub and a maroon button. */
export function OfferCard({
  badge,
  badgeTone,
  heading,
  sub,
  subTone = "dark",
  cta,
  href,
}: {
  badge: string;
  badgeTone: "pink" | "maroon";
  heading: string;
  sub: string;
  subTone?: "dark" | "grey";
  cta: string;
  href: string;
}) {
  return (
    <div className="flex w-full flex-col items-start gap-6 rounded-[32px] bg-white p-6 shadow-[0_8px_32px_rgba(30,29,25,0.08)] md:p-10 lg:w-[575px] lg:gap-8 lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none">
      <div className="flex flex-col items-start gap-5">
        <span className={`rounded-full px-4 py-2 text-[13px] font-medium leading-5 ${badgeTone === "pink" ? "bg-[#feb3d2] text-[#800039]" : "bg-[#800039] text-white"}`}>
          {badge}
        </span>
        <h2 className="whitespace-pre-line font-display text-[32px] font-medium leading-[40px] tracking-[-0.02em] text-[#800039] md:text-[40px] md:leading-[48px] lg:text-[48px] lg:leading-[56px]">
          {heading}
        </h2>
        <p className={`max-w-[575px] text-base leading-7 lg:text-lg ${subTone === "dark" ? "text-[#1e1d19]" : "text-[#525866]"}`}>{sub}</p>
      </div>
      <a
        href={href}
        className="group inline-flex h-14 items-center gap-2 rounded-full bg-[#800039] px-7 text-base font-medium text-white transition-colors hover:bg-[#61092f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#800039] focus-visible:ring-offset-2"
      >
        {cta}
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden className="transition-transform group-hover:translate-x-0.5">
          <path d="m8 5 5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </div>
  );
}
