import { ArrowRight, BagHappy } from "@/lib/iconsax";
import type { StorefrontProduct } from "@/lib/storefront/products";

export const BUNDLE_SLUGS = [
  "the-ramadan-reset-bundle",
  "the-gifting-edit-bundle",
  "the-fragrance-duo-bundle",
  "the-iftar-table-bundle",
] as const;

const COMPARE_AT: Record<string, number> = {
  "the-ramadan-reset-bundle": 2900,
  "the-gifting-edit-bundle": 3720,
  "the-fragrance-duo-bundle": 2400,
  "the-iftar-table-bundle": 3070,
};

const COMPACT_BUNDLES = [
  {
    slug: "the-gifting-edit-bundle",
    name: "The Gifting Edit",
    items: "4 items",
    description: "Attar · Hardcover read · Raw honey · Prayer cap",
  },
  {
    slug: "the-fragrance-duo-bundle",
    name: "The Fragrance Duo",
    items: "2 items",
    description: "Oud Al Layl for evening · A fresh attar for the day",
  },
  {
    slug: "the-iftar-table-bundle",
    name: "The Iftar Table",
    items: "3 items",
    description: "Medjool dates · Raw honey · Signature gift box",
  },
];

const RAMADAN_RESET_CONTENTS = [
  { name: "The Sealed Nectar", meta: "Hardcover" },
  { name: "Don't Be Sad", meta: "Hardcover" },
  { name: "The Seekers Journal", meta: "Guided journal" },
  { name: "Wooden tasbih", meta: "33 beads" },
];

function formatBDT(value: number) {
  return `৳${value.toLocaleString("en-US")}`;
}

function saveLabel(price: number | null, compareAt: number) {
  if (price === null) return null;
  const diff = compareAt - price;
  return diff > 0 ? `Save ৳${diff.toLocaleString("en-US")}` : null;
}

export function BundlesSection({ products }: { products: StorefrontProduct[] }) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const featured = bySlug.get("the-ramadan-reset-bundle");

  return (
    <section id="bundles" className="scroll-mt-28 w-full px-5 py-10 md:px-10 md:py-14 lg:px-20 lg:py-16">
      <div className="mb-6 flex flex-col items-start gap-4 md:mb-9 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-[24px] font-medium tracking-[-0.28px] md:text-[28px] text-[var(--color-text-primary,#181b25)]">
            Signature bundles
          </h2>
          <p className="text-base text-[var(--color-text-secondary,#525866)]">
            Considered sets built around a moment — priced together, packed together.
          </p>
        </div>
        <button
          type="button"
          className="flex shrink-0 items-center gap-2 rounded-full border border-[var(--color-neutral-200,#e1e4ea)] px-5 py-3 text-sm md:py-4 md:text-base font-medium text-[var(--color-neutral-900,#181b25)] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)]"
        >
          Shop all bundles
          <ArrowRight size={20} variant="Linear" />
        </button>
      </div>

      <div className="flex flex-col gap-4 md:gap-6 lg:flex-row">
        {/* Featured bundle */}
        <div className="flex w-full flex-col lg:w-[632px] lg:shrink-0 overflow-hidden rounded-[24px] border border-[var(--color-border-default,#e1e4ea)] bg-white">
          <div className="relative h-[200px] w-full bg-gradient-to-br md:h-[260px] lg:h-[320px] from-[#2e0f1a] via-[#4a1424] to-[#89122e]">
            <div className="absolute left-6 top-6 flex gap-2">
              <span className="rounded-full bg-[var(--color-brand-background,#89122e)] px-2 py-[2px] text-xs font-medium text-white">
                Seasonal pick
              </span>
              <span className="rounded-full border border-[var(--color-border-default,#e1e4ea)] bg-white px-2 py-[2px] text-xs font-medium text-[var(--color-text-secondary,#525866)]">
                4 items
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-5 p-5 md:gap-6 md:p-8">
            <div className="flex flex-col gap-2">
              <h3 className="font-display text-2xl font-medium text-[var(--color-text-primary,#181b25)]">
                The Ramadan Reset
              </h3>
              <p className="text-base text-[var(--color-text-secondary,#525866)]">
                Everything for a month of intention — two reflection reads, a
                guided daily journal and a wooden tasbih.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium text-[var(--color-text-tertiary,#717784)]">What&rsquo;s inside</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {RAMADAN_RESET_CONTENTS.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-3 rounded-xl bg-[var(--color-background-secondary,#f5f7fa)] py-2 pl-2 pr-3"
                  >
                    <div className="size-11 shrink-0 rounded-lg bg-[var(--color-background-tertiary,#f2f5f8)]" />
                    <div className="flex flex-col">
                      <p className="text-sm text-[var(--color-text-primary,#181b25)]">{item.name}</p>
                      <p className="text-xs text-[var(--color-text-tertiary,#717784)]">{item.meta}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-px w-full bg-[var(--color-border-subtle,#f2f5f8)]" />

            <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-[2px]">
                <div className="flex flex-wrap items-center gap-[10px]">
                  <span className="text-2xl font-medium text-[var(--color-brand-text,#750d2e)]">
                    {featured?.price !== null && featured?.price !== undefined
                      ? formatBDT(featured.price)
                      : "৳2,400"}
                  </span>
                  <span className="text-base text-[var(--color-text-tertiary,#717784)] line-through">
                    ৳2,900
                  </span>
                  <span className="rounded-full bg-[var(--color-status-success-background-subtle,#fdf1f4)] px-2 py-[2px] text-xs font-medium text-[var(--color-brand-text,#750d2e)]">
                    {saveLabel(featured?.price ?? 2400, 2900) ?? "Save ৳500"}
                  </span>
                </div>
                <p className="text-xs text-[var(--color-text-tertiary,#717784)]">
                  Bundle price vs. buying each item separately
                </p>
              </div>
              <button
                type="button"
                className="flex items-center justify-center gap-2 rounded-full bg-[var(--color-brand-background,#89122e)] px-5 py-4 text-sm font-medium text-white"
              >
                <BagHappy size={20} variant="Linear" />
                Add bundle to bag
              </button>
            </div>
          </div>
        </div>

        {/* Compact bundle list */}
        <div className="flex flex-1 flex-col gap-4 md:gap-6">
          {COMPACT_BUNDLES.map((bundle) => {
            const product = bySlug.get(bundle.slug);
            const compareAt = COMPARE_AT[bundle.slug];
            return (
              <div
                key={bundle.slug}
                className="flex flex-1 gap-4 rounded-[24px] border border-[var(--color-border-default,#e1e4ea)] bg-white py-2 pl-2 pr-4 md:gap-6 md:pr-6"
              >
                <div className="hidden w-[120px] shrink-0 self-stretch rounded-[20px] sm:block md:w-[204px] bg-[var(--color-background-tertiary,#f2f5f8)]" />
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 py-3 pl-2 sm:pl-0 md:py-4">
                  <div className="flex flex-col gap-2">
                    <span className="w-fit rounded-full border border-[var(--color-border-default,#e1e4ea)] px-2 py-[2px] text-xs font-medium text-[var(--color-text-secondary,#525866)]">
                      {bundle.items}
                    </span>
                    <p className="text-lg font-medium text-[var(--color-text-primary,#181b25)] md:text-xl">{bundle.name}</p>
                    <p className="text-sm text-[var(--color-text-tertiary,#717784)]">{bundle.description}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-[10px]">
                      <span className="text-xl font-medium text-[var(--color-brand-text,#750d2e)]">
                        {product?.price !== null && product?.price !== undefined
                          ? formatBDT(product.price)
                          : "—"}
                      </span>
                      <span className="text-sm text-[var(--color-text-tertiary,#717784)] line-through">
                        {formatBDT(compareAt)}
                      </span>
                      <span className="rounded-full bg-[var(--color-status-success-background-subtle,#fdf1f4)] px-2 py-[2px] text-xs font-medium text-[var(--color-brand-text,#750d2e)]">
                        {saveLabel(product?.price ?? null, compareAt) ?? ""}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="flex items-center gap-2 rounded-full border border-[var(--color-neutral-200,#e1e4ea)] px-4 py-3 text-sm font-medium text-[var(--color-neutral-900,#181b25)] shadow-[inset_0px_-2px_0px_0px_rgba(0,0,0,0.05)]"
                    >
                      <BagHappy size={20} variant="Linear" />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
