"use client";

import { useBag } from "@/components/storefront/bag-store";
import { useDeliveryRules } from "@/components/storefront/store-config";
import { watchCount } from "@/lib/storefront/bag";

const bn = (n: number) => n.toLocaleString("bn-BD");

/**
 * Free-delivery card on the product page: delivery is free when the order has 2 watches
 * (same rule as checkout and the order function). The bar shows how close the bag is.
 */
export function FreeDeliveryProgress() {
  const { cart } = useBag();
  const rules = useDeliveryRules();
  const need = rules.freeWatches;
  const have = Math.min(need, watchCount(cart));
  const left = need - have;
  const done = left === 0;
  const pct = (have / need) * 100;

  return (
    <section aria-label="ফ্রি ডেলিভারি" className="rounded-[20px] border border-[#e1e4ea] bg-white px-5 py-5 md:px-6">
      <p className="text-lg font-medium leading-[1.5] text-[#181b25]">
        {done ? (
          <>
            আপনার অর্ডারে ডেলিভারি <span className="text-[#d54033]">ফ্রি</span>
          </>
        ) : (
          <>
            একসাথে <span className="text-[#d54033]">{bn(need)}টা ঘড়ি</span> নিলে ডেলিভারি ফ্রি
          </>
        )}
      </p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={need}
        aria-valuenow={have}
        aria-label="ফ্রি ডেলিভারির দিকে অগ্রগতি"
        className="relative mt-5 h-2 rounded-full bg-[#eeecea]"
      >
        <span className="absolute inset-y-0 left-0 rounded-full bg-[#d54033] transition-[width] duration-500" style={{ width: `${pct}%` }} />
        <span
          aria-hidden
          className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#e1e4ea] bg-white transition-[left] duration-500"
          style={{ left: `clamp(10px, ${pct}%, calc(100% - 10px))` }}
        />
      </div>
      <p className="mt-3 text-right text-sm leading-5 text-[#717784]">
        {done ? "ফ্রি ডেলিভারি পাচ্ছেন" : have > 0 ? `আর ${bn(left)}টা নিলেই ফ্রি ডেলিভারি` : `ফ্রি ডেলিভারি · ${bn(need)}টা ঘড়ি`}
      </p>
    </section>
  );
}
