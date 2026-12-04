import { Add, Heart } from "@/lib/iconsax";

function formatBDT(value: number) {
  return `৳${value.toLocaleString("en-US")}`;
}

/** Minimal product card — matches the Figma "Product Card / Minimal" component
 *  used across Flash Deals and Curated for Everyday Living. */
export function ProductCard({
  name,
  price,
  compareAtPrice,
}: {
  name: string;
  price: number | null;
  compareAtPrice?: number;
}) {
  const onSale = typeof compareAtPrice === "number" && price !== null && compareAtPrice > price;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <div className="relative flex aspect-[4/5] w-full lg:aspect-auto lg:h-[316px] flex-col items-start overflow-hidden rounded-[20px] bg-[var(--color-background-tertiary,#f2f5f8)] p-3">
        {onSale && (
          <span className="rounded-sm bg-[var(--color-primary-500,#89122e)] px-[6px] py-[2px] text-[10px] font-medium text-white">
            Sale
          </span>
        )}
        <button
          type="button"
          aria-label="Add to wishlist"
          className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full border border-[var(--color-border-default,#e1e4ea)] bg-white text-[var(--color-greyscale-900,#0c0a20)]"
        >
          <Heart size={16} variant="Linear" />
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <p className="truncate text-sm font-medium text-[var(--color-text-primary,#181b25)]">{name}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[var(--color-brand-text,#750d2e)]">
              {price !== null ? formatBDT(price) : "—"}
            </span>
            {onSale && (
              <span className="text-xs text-[var(--color-text-tertiary,#717784)] line-through">
                {formatBDT(compareAtPrice!)}
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label={`Add ${name} to bag`}
            className="flex size-9 items-center justify-center rounded-full border border-[var(--color-border-default,#e1e4ea)] bg-white text-[var(--color-greyscale-900,#0c0a20)]"
          >
            <Add size={16} variant="Linear" />
          </button>
        </div>
      </div>
    </div>
  );
}
