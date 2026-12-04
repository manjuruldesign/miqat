import { Moon } from "@/lib/iconsax";

export function RamadanBanner() {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#1a0b12] via-[#2e0f1a] to-[#4a1424] px-5 py-14 md:px-10 md:py-20 lg:px-20 lg:py-24">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_80%_30%,rgba(137,18,46,0.5),transparent_60%)]"
      />
      <div className="relative z-10 flex max-w-[720px] flex-col gap-5 md:gap-6">
        <span className="flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white">
          <Moon size={14} variant="Linear" />
          Ramadan early access · 1448 AH
        </span>
        <h2 className="font-display text-[34px] font-medium leading-[1.2] text-white md:text-[48px] lg:text-[60px] lg:leading-[72px]">
          Prepare your heart before the month arrives.
        </h2>
        <p className="max-w-[560px] text-base text-[#cacfd8] md:text-lg">
          Reflection reads, journals, attars and dates — gathered early. MIQAT members shop the edit first.
        </p>

        <div className="flex items-center gap-3" aria-label="Countdown to early access">
          {[
            { value: "06", label: "days" },
            { value: "20", label: "hrs" },
            { value: "16", label: "min" },
          ].map((unit) => (
            <div
              key={unit.label}
              className="flex flex-col items-center gap-1 rounded-2xl bg-white/10 px-4 py-3 text-white"
            >
              <span className="text-xl font-medium">{unit.value}</span>
              <span className="text-xs text-white/70">{unit.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-full bg-[var(--color-primary-500,#89122e)] px-6 py-4 text-sm font-medium text-white"
          >
            Explore the edit
          </button>
          <button
            type="button"
            className="rounded-full border border-[#e1e4ea] bg-white px-6 py-4 text-sm font-medium text-[var(--color-greyscale-900,#0c0a20)] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)]"
          >
            Join for early access
          </button>
        </div>
      </div>
    </section>
  );
}
