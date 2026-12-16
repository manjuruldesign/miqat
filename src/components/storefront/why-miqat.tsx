import type { ComponentType, SVGProps } from "react";
import { Money, ShieldTick, TickCircle } from "@/lib/iconsax";

type Proof = {
  icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number; variant?: string }>;
  title: string;
  text: string;
};

/**
 * Three reasons to buy here and not elsewhere. Only add a point the store really keeps.
 * A fourth card (for example the warranty, once it's decided) fits in the same row.
 */
const PROOFS: Proof[] = [
  { icon: ShieldTick, title: "Genuine brands only", text: "Real brand watches, never copies. Every listing names the brand that made it." },
  { icon: TickCircle, title: "Checked by hand", text: "We start and check every watch by hand before it's packed." },
  { icon: Money, title: "Pay at your door", text: "Open the box, check your watch, then pay the courier. Cash on delivery all over Bangladesh." },
];

export function WhyMiqat() {
  return (
    <section className="flex w-full flex-col gap-6 bg-white px-5 py-12 md:gap-10 md:px-10 md:py-16 lg:gap-12 lg:px-20 lg:py-20">
      <h2 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.28px] text-[#0c0a20] md:text-[28px]">
        Why buy from Miqat
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
        {PROOFS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex flex-col gap-5 rounded-[24px] bg-[#f9f9f9] p-6 md:p-8">
            <span className="flex size-12 items-center justify-center rounded-full bg-[#89122e] text-white">
              <Icon size={24} variant="Linear" />
            </span>
            <div className="flex flex-col gap-2">
              <p className="text-lg font-medium leading-7 text-[#181b25] md:text-xl md:leading-[30px]">{title}</p>
              <p className="text-base leading-6 text-[#525866]">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
