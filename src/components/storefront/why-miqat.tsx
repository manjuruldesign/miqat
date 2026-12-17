import { Money } from "@/lib/iconsax";

/**
 * Why buy from Miqat, told as the journey of one order: from our hands to the customer's door and after.
 * A dark band with a brass timeline, so it reads differently from the occasion cards above it.
 * Every value is a policy fact (delivery, payment, replacement, warranty), never a sales claim.
 */
const STEPS = [
  { value: "Genuine", unit: "", title: "Checked by hand", text: "Real brands, never copies. We start and check each watch before it's packed." },
  { value: "2-4", unit: "days", title: "From Khulna to you", text: "Packed with care and sent all over Bangladesh. Free delivery on 2 or more watches." },
  { value: "৳0", unit: "upfront", title: "Pay at your door", text: "Open the box, check your watch, then pay the courier. Not right? Pay only the ৳120 delivery." },
  { value: "7", unit: "days", title: "Free replacement", text: "Faulty, wrong or damaged on arrival? We collect it and send a new one." },
  { value: "12", unit: "months", title: "Warranty", text: "Movement or factory fault later on? We replace it." },
];

export function WhyMiqat() {
  return (
    <section className="w-full bg-white px-5 py-12 md:px-10 md:py-16 lg:px-20 lg:py-20">
      <div className="relative overflow-hidden rounded-[32px] bg-[#161616] px-6 py-10 text-white md:px-10 md:py-14 lg:px-14 lg:py-16">
        <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-24 size-[420px] rounded-full bg-[#89122e]/40 blur-[120px]" />

        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-[560px] font-display text-[28px] font-medium leading-[1.15] tracking-[-0.5px] md:text-[40px]">
            From our hands <span className="text-[#d9c09a]">to yours.</span>
          </h2>
          <span className="flex w-fit items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium leading-5 text-white/80">
            <Money size={18} variant="Linear" color="currentColor" />
            Cash on delivery all over Bangladesh
          </span>
        </div>

        <ol className="relative mt-10 grid grid-cols-1 gap-0 md:mt-14 lg:grid-cols-5 lg:gap-6">
          {/* The brass line the steps hang on: down the side on mobile, across on desktop. */}
          <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-[#d9c09a] to-[#d9c09a]/10 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[7px] lg:h-px lg:w-auto lg:bg-gradient-to-r" />
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative flex gap-5 pb-8 last:pb-0 lg:flex-col lg:gap-6 lg:pb-0">
              <span className="relative z-10 mt-1 flex size-[15px] shrink-0 items-center justify-center rounded-full border border-[#d9c09a] bg-[#161616] lg:mt-0">
                <span className="size-[5px] rounded-full bg-[#d9c09a]" />
              </span>
              <div className="flex flex-col gap-3">
                <span className="text-xs font-medium uppercase leading-4 tracking-[1.5px] text-white/40">Step {i + 1}</span>
                <p className="flex items-baseline gap-2 font-display font-medium">
                  <span className={`leading-none text-[#d9c09a] ${s.value.length > 4 ? "text-[32px] tracking-[-1px] md:text-[34px]" : "text-[48px] tracking-[-2px] md:text-[56px]"}`}>{s.value}</span>
                  {s.unit && <span className="text-base leading-6 text-white/80">{s.unit}</span>}
                </p>
                <div className="flex flex-col gap-1">
                  <p className="text-base font-medium leading-6">{s.title}</p>
                  <p className="text-sm leading-5 text-white/60">{s.text}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
