import Image from "next/image";
import Link from "next/link";
import { ArrowRight2 } from "@/lib/iconsax";
import { DEFAULT_CONTENT, type BannerContent } from "@/lib/content/types";
import { Countdown } from "@/components/storefront/countdown";

/** Seasonal campaign banner, laid out like the gift box banner: full-bleed photo with copy on the left.
 *  Copy, link, schedule and countdown date come from Admin → Content → Banners. */
export function RamadanBanner({ banner = DEFAULT_CONTENT.banners.seasonal }: { banner?: BannerContent }) {
  return (
    <section className="relative flex w-full flex-col overflow-hidden bg-[#1c0c16] md:min-h-[520px] md:justify-center lg:min-h-[640px]">
      {/* Photo: full-bleed from md up, a cropped strip under the copy on mobile */}
      <div className="relative order-2 h-[300px] w-full sm:h-[380px] md:absolute md:inset-0 md:order-none md:h-auto">
        <Image
          src={banner.image_url || "/home/eid-watch-banner.jpg"}
          alt={banner.image_alt}
          fill
          sizes="100vw"
          className="object-cover object-[75%_50%] md:object-[70%_50%] lg:object-center"
        />
        {/* Keeps copy readable where the watch would sit behind it on tablets */}
        <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-[#1c0c16]/90 via-[#1c0c16]/40 to-transparent md:block lg:hidden" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#1c0c16] to-transparent md:hidden" />
      </div>

      <div className="relative z-10 order-1 flex w-full flex-col items-start gap-8 px-5 pb-6 pt-12 md:max-w-[620px] md:px-10 md:py-16 lg:max-w-none lg:gap-10 lg:px-20 lg:py-20">
        <div className="flex w-full flex-col items-start gap-5 lg:max-w-[540px]">
          {banner.eyebrow && (
            <span className="relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[linear-gradient(135deg,#750d2e_0%,#a8173c_55%,#750d2e_100%)] py-2 pl-2 pr-4 text-sm font-medium leading-5 tracking-[-0.1px] text-white shadow-[inset_0_0_0_1px_rgba(249,214,92,0.45)]">
              <span aria-hidden className="flex size-6 items-center justify-center rounded-full bg-[linear-gradient(135deg,#f9d65c,#e8a93a)] text-[#5a1020]">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 1.5l2.47 6.53L21 10.5l-6.53 2.47L12 19.5l-2.47-6.53L3 10.5l6.53-2.47L12 1.5z" />
                  <path d="M19 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z" opacity=".75" />
                </svg>
              </span>
              {banner.eyebrow}
              <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent animate-[badgeShine_3.2s_ease-in-out_infinite] motion-reduce:hidden" />
            </span>
          )}
          <div className="flex flex-col gap-2 tracking-[-0.1px]">
            <h2 className="font-display text-[36px] font-medium leading-[44px] text-white md:text-[48px] md:leading-[58px] lg:w-[680px] lg:text-[60px] lg:leading-[72px]">
              {banner.heading}
            </h2>
            {banner.body && <p className="max-w-[540px] text-base leading-7 text-[#cacfd8] md:text-lg">{banner.body}</p>}
          </div>
          {banner.countdown_to && <Countdown to={banner.countdown_to} />}
        </div>

        {banner.cta_label && (
          <Link
            href={banner.cta_href || "/search"}
            className="inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#89122e] px-5 text-base font-medium leading-6 tracking-[-0.1px] text-white transition-colors hover:bg-[#750d2e]"
          >
            {banner.cta_label}
            <ArrowRight2 data-motion="slide" size={20} variant="Linear" />
          </Link>
        )}
      </div>
    </section>
  );
}
