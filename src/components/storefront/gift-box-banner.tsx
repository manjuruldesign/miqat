import { ArrowRight, Box } from "@/lib/iconsax";

export function GiftBoxBanner() {
  return (
    <section className="relative w-full overflow-hidden bg-[var(--color-brand-50,#fdf1f4)] px-5 py-14 md:px-10 md:py-20 lg:px-20 lg:py-24">
      <div
        aria-hidden
        className="absolute inset-y-0 right-0 hidden w-[40%] bg-gradient-to-bl from-[#f9d4cc] via-[#f2a39e] to-[var(--color-brand-border,#f2a39e)] opacity-60 md:block"
      />
      <div className="relative z-10 flex max-w-[540px] flex-col gap-5 md:max-w-[56%] md:gap-6 lg:max-w-[540px]">
        <span className="flex w-fit items-center gap-2 rounded-full border border-[var(--color-brand-border,#f2a39e)] bg-white px-3 py-1 text-xs font-medium text-[var(--color-brand-text,#750d2e)]">
          <Box size={14} variant="Linear" />
          The MIQAT gift box
        </span>
        <h2 className="font-display text-[34px] font-medium leading-[1.2] text-[var(--color-brand-text,#750d2e)] md:text-[48px] lg:text-[60px]">
          Give something that means something.
        </h2>
        <p className="text-base text-[var(--color-text-secondary,#525866)] md:text-lg">
          Curated sets of books, attar, honey and prayer essentials — packed by hand in our signature box, ready to give.
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-6">
          <button
            type="button"
            className="flex items-center gap-2 rounded-full bg-[var(--color-brand-background,#89122e)] px-6 py-4 text-sm font-medium text-white"
          >
            Shop gift boxes
            <ArrowRight size={18} variant="Linear" />
          </button>
          <button
            type="button"
            className="flex items-center gap-2 text-sm font-medium text-[var(--color-brand-text,#750d2e)]"
          >
            See signature bundles
            <ArrowRight size={18} variant="Linear" />
          </button>
        </div>
      </div>
    </section>
  );
}
