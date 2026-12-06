import { ArrowRight } from "@/lib/iconsax";
import { ProductCard } from "./product-card";
import type { StorefrontProduct } from "@/lib/storefront/products";

export const CURATED_SLUGS = [
  "the-seekers-journal",
  "charcoal-everyday-panjabi",
  "minimalist-field-watch",
  "oud-al-layl-attar-6ml",
  "cream-everyday-panjabi",
  "classic-reading-set-3-books",
  "signature-gift-box",
  "medjool-dates-1kg",
] as const;

const COMPARE_AT: Record<string, number> = {
  "the-seekers-journal": 1000,
  "oud-al-layl-attar-6ml": 1470,
  "medjool-dates-1kg": 2000,
};

export function CuratedSection({ products }: { products: StorefrontProduct[] }) {
  if (products.length === 0) return null;
  const [row1, row2] = [products.slice(0, 4), products.slice(4, 8)];

  return (
    <section className="w-full bg-white px-5 py-10 md:px-10 md:py-14 lg:px-20 lg:py-16">
      <div className="mb-6 flex flex-col items-start gap-4 md:mb-9 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-[24px] font-medium tracking-[-0.28px] md:text-[28px] text-[var(--color-text-primary,#181b25)]">
            Curated for everyday living
          </h2>
          <p className="text-sm text-[var(--color-text-secondary,#525866)] md:text-base">
            A short list of pieces we&rsquo;d use ourselves — each one checked before it ships.
          </p>
        </div>
        <button
          type="button"
          className="flex shrink-0 items-center gap-2 rounded-full border border-[var(--color-neutral-200,#e1e4ea)] h-14 whitespace-nowrap px-5 text-sm md:text-base font-medium text-[var(--color-neutral-900,#181b25)] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)]"
        >
          View all products
          <ArrowRight size={20} variant="Linear" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 md:grid-cols-4 md:gap-y-9">
        {[...row1, ...row2].map((p) => (
          <ProductCard key={p.id} name={p.name} price={p.price} compareAtPrice={COMPARE_AT[p.slug]} />
        ))}
      </div>
    </section>
  );
}
