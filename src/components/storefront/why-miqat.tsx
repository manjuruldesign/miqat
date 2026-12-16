import Image from "next/image";
import type { ComponentType, SVGProps } from "react";
import { Money, ShieldTick, TickCircle, Truck, Refresh2 } from "@/lib/iconsax";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number; variant?: string; color?: string }>;

/**
 * Why buy from Miqat, as a bento of the promises the store really keeps.
 * Every number here is a policy fact (warranty, replacement window, delivery), never a sales claim.
 */
function Stat({ icon: Icon, value, unit, title, text, tone }: { icon: Icon; value: string; unit: string; title: string; text: string; tone: "cream" | "ink" }) {
  const dark = tone === "ink";
  return (
    <div className={`flex flex-col justify-between gap-8 rounded-[28px] p-6 md:p-8 ${dark ? "bg-[#161616] text-white" : "bg-[#f5f2ec] text-[#181b25]"}`}>
      <span className={`flex size-11 items-center justify-center rounded-full ${dark ? "bg-white/10 text-[#d9c09a]" : "bg-white text-[#89122e]"}`}>
        <Icon size={22} variant="Linear" color="currentColor" />
      </span>
      <div className="flex flex-col gap-3">
        <p className="flex items-baseline gap-2 font-display font-medium">
          <span className={`text-[56px] leading-none tracking-[-2px] md:text-[64px] ${dark ? "text-[#d9c09a]" : "text-[#89122e]"}`}>{value}</span>
          <span className="text-lg leading-6">{unit}</span>
        </p>
        <div className="flex flex-col gap-1">
          <p className="text-base font-medium leading-6">{title}</p>
          <p className={`text-sm leading-5 ${dark ? "text-white/70" : "text-[#525866]"}`}>{text}</p>
        </div>
      </div>
    </div>
  );
}

export function WhyMiqat() {
  return (
    <section className="flex w-full flex-col gap-6 bg-white px-5 py-12 md:gap-10 md:px-10 md:py-16 lg:gap-12 lg:px-20 lg:py-20">
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.28px] text-[#0c0a20] md:text-[28px]">
          Why buy from Miqat
        </h2>
        <p className="text-base leading-6 text-[#525866]">Five promises we keep on every order.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-4 lg:grid-rows-2">
        {/* Pay at your door: the biggest promise gets the biggest tile. */}
        <div className="relative flex min-h-[360px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#6b0f2a] p-6 text-white md:col-span-2 md:p-10 lg:row-span-2">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-[360px] rounded-full border border-white/10" />
          <div aria-hidden className="pointer-events-none absolute -right-8 -top-8 size-[220px] rounded-full border border-white/10" />
          <span className="flex w-fit items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium leading-5">
            <Money size={18} variant="Linear" color="currentColor" />
            Cash on delivery all over Bangladesh
          </span>
          <div className="relative flex flex-col gap-4">
            <p className="font-display font-medium">
              <span className="block text-[88px] leading-none tracking-[-4px] text-[#d9c09a] md:text-[120px]">৳0</span>
              <span className="mt-3 block text-[24px] leading-[1.2] md:text-[32px]">to pay before it reaches you.</span>
            </p>
            <p className="max-w-[440px] text-base leading-6 text-white/75">
              Open the box, check your watch, then pay the courier. Not right? Hand it back and pay only the ৳120 delivery.
            </p>
          </div>
        </div>

        {/* Checked by hand: a real photo instead of an icon. */}
        <div className="relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded-[28px] bg-[#e5e5e5] md:col-span-2 lg:col-span-1">
          <Image
            src="/demo/moveon/poedagar-821-steel-black-1-v4.jpg"
            alt="A Poedagar 821 on a plain grey background"
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
          <div className="relative m-3 flex flex-col gap-1 rounded-[20px] bg-white/90 p-4 backdrop-blur">
            <p className="flex items-center gap-2 text-base font-medium leading-6 text-[#181b25]">
              <TickCircle size={18} variant="Bold" color="#89122e" />
              Checked by hand
            </p>
            <p className="text-sm leading-5 text-[#525866]">Genuine brands only, never copies. Each watch is started and checked before it's packed.</p>
          </div>
        </div>

        <Stat icon={ShieldTick} value="12" unit="months" title="Warranty" text="Movement or factory fault? We replace it." tone="ink" />
        <Stat icon={Refresh2} value="7" unit="days" title="Free replacement" text="Faulty, wrong or damaged on arrival. We collect it and send a new one." tone="cream" />
        <Stat icon={Truck} value="2-4" unit="days" title="To your door" text="Packed and sent from Khulna. Free delivery on 2 or more watches." tone="cream" />
      </div>
    </section>
  );
}
