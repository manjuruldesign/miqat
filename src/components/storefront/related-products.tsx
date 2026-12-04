import Link from "next/link";
import type { ListingProduct } from "@/lib/storefront/listing";

function formatBDT(value: number) {
  return `৳${value.toLocaleString("en-US")}`;
}

export function RelatedProducts({
  products,
  categorySlug,
}: {
  products: ListingProduct[];
  categorySlug: string | null;
}) {
  if (products.length === 0) return null;

  return (
    <section className="flex w-full flex-col gap-6 border-t border-[var(--color-border-subtle,#f2f5f8)] py-10">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-medium tracking-[-0.2px] text-[#0c0a20]">Pairs well with</h2>
        {categorySlug && (
          <Link
            href={`/category/${categorySlug}`}
            className="text-sm font-medium text-[var(--color-brand-text,#750d2e)]"
          >
            View all →
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {products.map((p) => {
          const onSale = p.compareAtPrice !== null && p.price !== null && p.compareAtPrice > p.price;
          return (
            <Link key={p.id} href={`/product/${p.slug}`} className="flex flex-col gap-3">
              <div className="relative flex aspect-square w-full items-start overflow-hidden rounded-2xl bg-[var(--color-background-tertiary,#f2f5f8)] p-2.5">
                {onSale && (
                  <span className="rounded-sm bg-[var(--color-brand-background,#89122e)] px-[6px] py-[2px] text-[10px] font-medium text-white">
                    Sale
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <p className="truncate text-sm font-medium text-[#181b25]">{p.name}</p>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[var(--color-brand-text,#750d2e)]">
                    {p.price !== null ? formatBDT(p.price) : "—"}
                  </span>
                  {onSale && (
                    <span className="text-xs text-[var(--color-text-tertiary,#717784)] line-through">
                      {formatBDT(p.compareAtPrice!)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
