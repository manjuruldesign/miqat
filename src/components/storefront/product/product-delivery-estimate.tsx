"use client";

import { Box, Home, ShoppingCart } from "@/lib/iconsax";
import { useDeliveryDates } from "@/components/storefront/delivery-timeline";

/**
 * Delivery estimate on the product page: three steps top to bottom, joined by a dashed line.
 * Same dates as the homepage timeline (today in Dhaka, one nationwide estimate from Admin → Settings → Delivery).
 */
export function ProductDeliveryEstimate() {
  const { today, packed, doorstep, flatFee } = useDeliveryDates();
  const steps = [
    { Icon: ShoppingCart, title: "Order today", date: today, text: "Cash on delivery all over Bangladesh." },
    { Icon: Box, title: "Handed to courier", date: packed, text: "Packed with care and sent out." },
    {
      Icon: Home,
      title: "At your door",
      date: doorstep,
      text: flatFee ? `Delivery ৳${flatFee} anywhere in Bangladesh.` : "Home delivery all over Bangladesh.",
    },
  ];

  return (
    <section aria-label="Estimated delivery dates" className="-mx-5 bg-[#f5f5f5] px-5 py-8 md:mx-0 md:rounded-2xl md:px-6 md:py-7">
      <ol className="flex flex-col">
        {steps.map(({ Icon, title, date, text }, i) => (
          <li key={title} className="relative flex gap-4 pb-7 last:pb-0">
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className="absolute bottom-2 left-[27px] top-[64px] w-0 border-l-2 border-dashed border-[#d9c3ca]"
              />
            )}
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-[#e6b9c5] bg-[#f9eef1] text-[#89122e]">
              <Icon size={24} variant="Linear" />
            </span>
            <div className="flex min-w-0 flex-col gap-1.5 pt-2">
              <p className="text-lg font-medium leading-[1.4] text-[#181b25]" aria-live="polite">
                {title},{" "}
                {date ?? <span className="inline-block h-5 w-24 animate-pulse rounded bg-black/5 align-middle" />}
              </p>
              <p className="text-[15px] leading-[1.6] text-[#717784]">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
