import { ArrowRight } from "iconsax-react";

const MOMENTS = [
  {
    tag: "Most loved",
    title: "For Jumu'ah",
    copy: "Panjabi, attar and a quiet watch — dressed for the day.",
    feature: true,
    gradient: "from-[#2a1620] via-[#4a2432] to-[#89122e]",
  },
  {
    title: "For Ramadan",
    copy: "Reads, journals and a tasbih for the month",
    gradient: "from-[#1c1430] via-[#2c2040] to-[#1a144f]",
  },
  {
    title: "For gifting",
    copy: "Ready-to-give, packed by hand",
    gradient: "from-[#2a1818] via-[#4a2828] to-[#750d2f]",
  },
  {
    title: "For daily reading",
    copy: "Books worth sitting with",
    gradient: "from-[#181818] via-[#2a2420] to-[#403020]",
  },
  {
    title: "For the iftar table",
    copy: "Medjool dates and raw honey",
    gradient: "from-[#201614] via-[#3a241a] to-[#5c3418]",
  },
];

export function MomentsSection() {
  const [feature, ...rest] = MOMENTS;

  return (
    <section className="w-full px-20 py-16">
      <h2 className="mb-9 font-display text-[28px] font-medium tracking-[-0.28px] text-[var(--color-text-primary,#181b25)]">
        Shop by moment
      </h2>

      <div className="flex gap-6">
        <div
          className={`relative flex h-[600px] flex-1 flex-col justify-end overflow-hidden rounded-[24px] bg-gradient-to-br p-8 ${feature.gradient}`}
        >
          <div className="relative flex w-full items-end justify-between">
            <div className="flex flex-col gap-[10px]">
              <span className="w-fit rounded-full border border-white/24 bg-white/16 px-[10px] py-1 text-xs font-medium text-white">
                {feature.tag}
              </span>
              <p className="font-display text-[30px] font-medium leading-[38px] text-white">{feature.title}</p>
              <p className="max-w-[280px] text-sm text-[var(--color-neutral-200,#e1e4ea)]">{feature.copy}</p>
            </div>
            <span className="flex size-12 items-center justify-center rounded-full bg-white text-[var(--color-greyscale-900,#0c0a20)]">
              <ArrowRight size={20} variant="Linear" />
            </span>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-2 gap-6">
          {rest.map((moment) => (
            <div
              key={moment.title}
              className={`relative flex h-full flex-col justify-end overflow-hidden rounded-[24px] bg-gradient-to-br p-6 ${moment.gradient}`}
            >
              <div className="relative flex w-full items-end justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <p className="text-xl font-medium leading-[30px] text-white">{moment.title}</p>
                  <p className="text-sm text-[var(--color-neutral-200,#e1e4ea)]">{moment.copy}</p>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-[var(--color-greyscale-900,#0c0a20)]">
                  <ArrowRight size={18} variant="Linear" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
