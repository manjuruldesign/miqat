import { Edit2, Image as ImageIcon, MessageText, Truck } from "@/lib/iconsax";
import type { PrintKind } from "@/lib/storefront/custom-frames-shared";

const STEPS: Record<PrintKind, { icon: typeof ImageIcon; title: string; body: string }[]> = {
  frame: [
    { icon: ImageIcon, title: "Choose a design", body: "Pick one you like from the gallery" },
    { icon: Edit2, title: "Write the names", body: "One person or a whole class, all at once" },
    { icon: MessageText, title: "Check the preview", body: "We send a preview on WhatsApp before printing" },
    { icon: Truck, title: "Delivered framed", body: "In a neat box, all over Bangladesh" },
  ],
  nikahnama: [
    { icon: ImageIcon, title: "Choose a design", body: "Pick one you like from the gallery" },
    { icon: Edit2, title: "Add the couple's details", body: "Names, date, venue and mahr" },
    { icon: MessageText, title: "Check the preview", body: "We send a preview on WhatsApp before printing" },
    { icon: Truck, title: "Delivered with care", body: "In a neat pack, all over Bangladesh" },
  ],
};

/** The four steps of a made-to-order print, shown on the gallery page. */
export function PrintSteps({ kind }: { kind: PrintKind }) {
  return (
    <ol className="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
      {STEPS[kind].map((s, i) => {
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
