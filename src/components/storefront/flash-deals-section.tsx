import { ArrowRight2 } from "@/lib/iconsax";
import { ProductCard } from "./product-card";
import type { StorefrontProduct } from "@/lib/storefront/products";

export const FLASH_DEALS_SLUGS = [
  "the-seekers-journal",
  "raw-sundarbans-honey-500g",
  "velvet-prayer-mat-maroon",
  "wooden-tasbih-33-beads",
  "medjool-dates-1kg",
] as const;

// The homepage design shows a struck-through "original" price for each deal;
// product_variants has no compare_at_price column, so the original prices
// from the Figma copy are kept here rather than modeled in the database.
const COMPARE_AT: Record<string, number> = {
  "the-seekers-journal": 1000,
  "raw-sundarbans-honey-500g": 800,
  "velvet-prayer-mat-maroon": 2100,
  "wooden-tasbih-33-beads": 500,
  "medjool-dates-1kg": 2000,
};

export function FlashDealsSection({ products }: { products: StorefrontProduct[] }) {
  if (products.length === 0) return null;

  return (
    <section className="w-full px-20 py-16">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-[28px] font-medium tracking-[-0.28px] text-[var(--color-text-primary,#181b25)]">
          This week&rsquo;s picks
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous"
            className="flex size-10 items-center justify-center rounded-full bg-[var(--color-background-tertiary,#f2f5f8)] text-[var(--color-greyscale-400,#6d6c79)]"
          >
            <ArrowRight2 size={16} variant="Linear" className="rotate-180" />
          </button>
          <button
            type="button"
            aria-label="Next"
            className="flex size-10 items-center justify-center rounded-full bg-[var(--color-primary-600,#750d2f)] text-white"
          >
            <ArrowRight2 size={16} variant="Linear" />
          </button>
        </div>
      </div>

      <div className="flex gap-6 rounded-[32px] bg-white p-8 shadow-[var(--shadow-sm)]">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            name={product.name}
            price={product.price}
            compareAtPrice={COMPARE_AT[product.slug]}
          />
        ))}
      </div>
    </section>
  );
}
