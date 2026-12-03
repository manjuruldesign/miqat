import { ArrowRight } from "iconsax-react";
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
    <section className="w-full bg-white px-20 py-16">
      <div className="mb-9 flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-[28px] font-medium tracking-[-0.28px] text-[var(--color-text-primary,#181b25)]">
            Curated for everyday living
          </h2>
          <p className="text-base text-[var(--color-text-secondary,#525866)]">
            A short list of pieces we&rsquo;d use ourselves — each one checked before it ships.
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full border border-[var(--color-neutral-200,#e1e4ea)] px-5 py-4 text-base font-medium text-[var(--color-neutral-900,#181b25)] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)]"
        >
          View all products
          <ArrowRight size={20} variant="Linear" />
        </button>
      </div>

      <div className="flex flex-col gap-9">
        <div className="flex gap-4">
          {row1.map((p) => (
            <ProductCard key={p.id} name={p.name} price={p.price} compareAtPrice={COMPARE_AT[p.slug]} />
          ))}
        </div>
        <div className="flex gap-4">
          {row2.map((p) => (
            <ProductCard key={p.id} name={p.name} price={p.price} compareAtPrice={COMPARE_AT[p.slug]} />
          ))}
        </div>
      </div>
    </section>
  );
}
