import { Edit2, Image as ImageIcon, MessageText, Truck } from "@/lib/iconsax";

const STEPS = [
  { icon: ImageIcon, title: "ডিজাইন বেছে নিন", body: "গ্যালারি থেকে পছন্দের ডিজাইন" },
  { icon: Edit2, title: "নামগুলো লিখুন", body: "একজন বা পুরো ক্লাস, একসাথে সব নাম" },
  { icon: MessageText, title: "প্রিভিউ দেখে নিন", body: "প্রিন্টের আগে WhatsApp-এ প্রিভিউ পাঠাই" },
  { icon: Truck, title: "ফ্রেমসহ ডেলিভারি", body: "সুন্দর বক্সে, সারা বাংলাদেশে" },
];

/** The four steps of a custom frame order, shown on the gallery and design pages. */
export function FrameSteps({ compact = false }: { compact?: boolean }) {
  return (
    <ol className={`grid w-full gap-3 ${compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 lg:grid-cols-4"}`}>
      {STEPS.map((s, i) => {
        const IconC = s.icon;
        return (
          <li key={s.title} className="flex items-start gap-3 rounded-[20px] border border-[#e1e4ea] bg-white p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#fdf1f4] text-[#89122e]">
              <IconC size={20} variant="Linear" />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-medium leading-5 text-[#181b25]">
                {i + 1}. {s.title}
              </span>
              <span className="text-xs leading-4 text-[#717784]">{s.body}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
