import Link from "next/link";
import { ArrowRight } from "@/lib/iconsax";

export function Hero() {
  return (
    <section className="relative w-full overflow-hidden bg-[var(--color-primary-50,#fff5f0)] px-5 pb-10 pt-6 md:px-10 md:pb-16 md:pt-8 lg:px-20 lg:pb-20 lg:pt-10">
      <div className="relative mx-auto flex min-h-[420px] w-full max-w-[1280px] items-center overflow-hidden rounded-[32px] md:min-h-[480px] md:rounded-[40px] lg:min-h-[560px] lg:rounded-[50px] bg-white">
        {/* Decorative gradient stand-in for the hero photography (undownloadable
            in this environment — see README). Mirrors the warm maroon/cream
            palette used in the Figma composition. */}
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 hidden w-[46%] bg-gradient-to-br from-[#fdeee7] via-[#f3c9c1] to-[var(--color-primary-500,#89122e)] opacity-90 md:block"
        />
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 hidden w-[46%] bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)] md:block"
        />

        <div className="relative z-10 max-w-[620px] px-6 py-10 sm:px-10 md:max-w-[54%] md:py-[60px] lg:max-w-[620px] lg:px-[60px]">
          <h1 className="font-display text-[34px] font-medium leading-[1.2] tracking-[-0.68px] text-[var(--color-greyscale-900,#0c0a20)] sm:text-[44px] lg:text-[56px] lg:tracking-[-1.12px]">
            Islamic lifestyle,
            <br />
            thoughtfully curated.
          </h1>
          <p className="mt-4 max-w-[460px] text-base md:mt-5 md:text-lg text-[var(--color-greyscale-500,#555463)]">
            Books, attar, panjabi, watches and gifts — chosen for everyday
            Muslim life and checked by hand.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-flex h-[50px] items-center gap-2 rounded-full bg-[var(--color-primary-500,#89122e)] px-6 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            Explore the collection
            <ArrowRight size={18} variant="Linear" />
          </Link>

          <div className="mt-12 flex items-center gap-2" aria-hidden>
            <span className="h-[3px] w-8 rounded-full bg-[var(--color-primary-600,#750d2f)]" />
            <span className="h-[3px] w-8 rounded-full bg-[var(--color-primary-600,#750d2f)] opacity-20" />
            <span className="h-[3px] w-8 rounded-full bg-[var(--color-primary-600,#750d2f)] opacity-20" />
          </div>
        </div>
      </div>
    </section>
  );
}
