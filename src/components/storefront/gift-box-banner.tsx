import Image from "next/image";
import Link from "next/link";
import { ArrowRight2, Box } from "@/lib/iconsax";
import { DEFAULT_CONTENT, type BannerContent } from "@/lib/content/types";

/** "Section — Gift Box Banner" (Figma 4333:14514). Full-bleed photo with copy on the left. */
export function GiftBoxBanner({
  banner = DEFAULT_CONTENT.banners.giftbox,
  showCombos = true,
}: {
  banner?: BannerContent;
  /** The "কম্বোগুলো দেখুন" link jumps to the homepage bundles section; hide it where that section isn't on the page. */
  showCombos?: boolean;
}) {
  return (
    <section className="relative flex w-full flex-col overflow-hidden bg-[#e9d4b6] md:min-h-[520px] md:justify-center lg:min-h-[640px]">
      {/* Photo: full-bleed from md up, a cropped strip under the copy on mobile */}
      <div className="relative order-2 h-[300px] w-full sm:h-[380px] md:absolute md:inset-0 md:order-none md:h-auto">
        <Image
          src={banner.image_url || "/home/gift-box-banner.jpg"}
          alt={banner.image_alt}
          fill
          sizes="100vw"
          className="object-cover object-[75%_50%] md:object-[70%_50%] lg:object-center"
        />
        {/* Keeps copy readable where the box would sit behind it on tablets */}
        <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-[#d6bea0]/90 via-[#d6bea0]/40 to-transparent md:block lg:hidden" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#e9d4b6] to-transparent md:hidden" />
      </div>

      <div className="relative z-10 order-1 flex w-full flex-col items-start gap-8 px-5 pb-6 pt-12 md:max-w-[620px] md:px-10 md:py-16 lg:max-w-none lg:gap-10 lg:px-20 lg:py-20">
        <div className="flex w-full flex-col items-start gap-5 lg:max-w-[540px]">
          <span className="flex items-center gap-2 rounded-full border border-[#f2a39e] bg-white px-3 py-1.5 text-sm font-medium leading-5 tracking-[-0.1px] text-[#750d2e]">
            <Box size={16} variant="Linear" />
            {banner.eyebrow}
          </span>
          <div className="flex flex-col gap-2 tracking-[-0.1px]">
            <h2 className="font-display text-[36px] font-medium leading-[44px] text-[#750d2e] md:text-[48px] md:leading-[58px] lg:w-[680px] lg:text-[60px] lg:leading-[72px]">
              {banner.heading}
            </h2>
            <p className="max-w-[540px] text-base leading-7 text-[#525866] md:text-lg">
              {banner.body}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            href={banner.cta_href || "/category/gift-box"}
            className="inline-flex items-center justify-center gap-2 h-14 whitespace-nowrap rounded-full bg-[#89122e] px-5 text-base font-medium leading-6 tracking-[-0.1px] text-white transition-colors hover:bg-[#750d2e]"
          >
            {banner.cta_label || "গিফট বক্স দেখুন"}
            <ArrowRight2 data-motion="slide" size={20} variant="Linear" />
          </Link>
          {showCombos && (
          <Link
            href="#bundles"
            className="group inline-flex items-center gap-2 py-2 text-base font-medium leading-6 tracking-[-0.1px] text-[#181b25] hover:text-[#750d2e]"
          >
            কম্বোগুলো দেখুন
            <ArrowRight2 data-motion="slide" size={20} variant="Linear" className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          )}
        </div>
      </div>
    </section>
  );
}
