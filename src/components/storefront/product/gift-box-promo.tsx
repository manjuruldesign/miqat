import Image from "next/image";
import Link from "next/link";
import { ArrowRight2, Box } from "@/lib/iconsax";

/** Compact gift box cross-sell shown at the bottom of panjabi, watch and attar product pages. */
export function GiftBoxPromo() {
  return (
    <section
      aria-label="MIQAT গিফট বক্স"
      className="flex w-full flex-col overflow-hidden rounded-[32px] bg-[#e9d4b6] md:flex-row md:items-stretch"
    >
      <div className="flex flex-1 flex-col items-start justify-center gap-5 p-6 md:p-10 lg:p-12">
        <span className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium leading-5 text-[#750d2e]">
          <Box size={16} variant="Linear" />
          উপহারের জন্য
        </span>
        <div className="flex flex-col gap-2 tracking-[-0.1px]">
          <h2 className="text-[28px] font-medium leading-9 text-[#750d2e] md:text-[36px] md:leading-[44px]">MIQAT গিফট বক্স</h2>
          <p className="max-w-[460px] text-base leading-7 text-[#525866]">
            পাঞ্জাবি, ঘড়ি আর আতর মিলিয়ে প্রিমিয়াম বক্সে সাজানো কম্বো। ঈদ, বিয়ে বা প্রিয়জনের জন্য উপহার, আলাদা কেনার চেয়ে কম দামে।
          </p>
        </div>
        <Link
          href="/category/gift-box"
          className="flex h-12 items-center gap-2 rounded-full bg-[#89122e] px-6 text-base font-medium text-white transition-colors hover:bg-[#750d2e]"
        >
          গিফট বক্স দেখুন
          <ArrowRight2 size={18} variant="Linear" color="currentColor" />
        </Link>
      </div>
      <div className="relative h-[240px] w-full md:h-auto md:min-h-[320px] md:w-[46%]">
        <Image src="/home/gift-box-banner.jpg" alt="MIQAT গিফট বক্স" fill sizes="(min-width: 768px) 46vw, 100vw" className="object-cover" />
      </div>
    </section>
  );
}
