"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown2, SearchNormal1 } from "@/lib/iconsax";
import type { ListingCategory, ListingProduct } from "@/lib/storefront/listing";

function formatBDT(value: number) {
  return `৳${value.toLocaleString("en-US")}`;
}

const MOMENT_CHIPS = ["Jumu'ah", "Ramadan", "Gifting", "Daily reading", "Iftar table"];

type SortKey = "featured" | "price-asc" | "price-desc" | "name-asc";

function ListingCard({ product }: { product: ListingProduct }) {
  const onSale =
    product.compareAtPrice !== null && product.price !== null && product.compareAtPrice > product.price;

  return (
    <Link href={`/product/${product.slug}`} className="flex min-w-0 flex-1 flex-col gap-3">
      <div className="relative flex aspect-[4/5] w-full lg:aspect-auto lg:h-[384px] flex-col items-start overflow-hidden rounded-[20px] bg-[var(--color-background-tertiary,#f2f5f8)] p-3">
        {onSale && (
          <span className="rounded-sm bg-[var(--color-brand-background,#89122e)] px-[6px] py-[2px] text-[10px] font-medium text-white">
            Sale
          </span>
        )}
      </div>
      <div className="flex w-full flex-col gap-1">
        <p className="w-full truncate text-sm font-medium text-[var(--color-text-primary,#181b25)]">
          {product.name}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-[var(--color-brand-text,#750d2e)]">
            {product.price !== null ? formatBDT(product.price) : "—"}
          </span>
          {onSale && (
            <span className="text-xs text-[var(--color-text-tertiary,#717784)] line-through">
              {formatBDT(product.compareAtPrice!)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function Checkbox({ checked }: { checked: boolean }) {
  return (
    <span
      className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
        checked
          ? "border-[var(--color-brand-background,#89122e)] bg-[var(--color-brand-background,#89122e)]"
          : "border-[var(--color-border-strong,#e1e4ea)] bg-white"
      }`}
    >
      {checked && (
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden>
          <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex w-full flex-col gap-[14px] border-t border-[var(--color-border-default,#e1e4ea)] p-5 first:border-t-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-[16px] font-medium tracking-[-0.1px] text-[var(--color-text-primary,#181b25)]">
          {title}
        </span>
        <ArrowDown2
          size={16}
          variant="Linear"
          className={`text-[var(--color-text-tertiary,#717784)] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && children}
    </div>
  );
}

export function FilterListing({
  title,
  description,
  breadcrumb,
  categories,
  activeCategorySlug,
  products,
  searchQuery,
}: {
  title: string;
  description: string;
  breadcrumb: string;
  categories: ListingCategory[];
  activeCategorySlug?: string;
  products: ListingProduct[];
  searchQuery?: string;
}) {
  const router = useRouter();
  const [headerQuery, setHeaderQuery] = useState(searchQuery ?? "");
  const [sort, setSort] = useState<SortKey>("featured");
  const [sortOpen, setSortOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedMoments, setSelectedMoments] = useState<string[]>([]);

  const bounds = useMemo(() => {
    const prices = products.map((p) => p.price).filter((p): p is number => p !== null);
    return {
      min: prices.length ? Math.min(...prices) : 0,
      max: prices.length ? Math.max(...prices) : 0,
    };
  }, [products]);

  const [minPrice, setMinPrice] = useState(bounds.min);
  const [maxPrice, setMaxPrice] = useState(bounds.max);
  const rangeSpan = Math.max(bounds.max - bounds.min, 1);

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (p.price !== null && (p.price < minPrice || p.price > maxPrice)) return false;
      if (inStockOnly && !p.inStock) return false;
      return true;
    });

    switch (sort) {
      case "price-asc":
        list = [...list].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
        break;
      case "price-desc":
        list = [...list].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;
      case "name-asc":
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
    }
    return list;
  }, [products, minPrice, maxPrice, inStockOnly, sort]);

  const activeFilters: { label: string; clear: () => void }[] = [];
  if (inStockOnly) activeFilters.push({ label: "In stock", clear: () => setInStockOnly(false) });
  if (minPrice !== bounds.min || maxPrice !== bounds.max) {
    activeFilters.push({
      label: `${formatBDT(minPrice)}–${formatBDT(maxPrice)}`,
      clear: () => {
        setMinPrice(bounds.min);
        setMaxPrice(bounds.max);
      },
    });
  }
  for (const moment of selectedMoments) {
    activeFilters.push({
      label: moment,
      clear: () => setSelectedMoments((m) => m.filter((x) => x !== moment)),
    });
  }

  function clearAll() {
    setInStockOnly(false);
    setMinPrice(bounds.min);
    setMaxPrice(bounds.max);
    setSelectedMoments([]);
  }

  function submitHeaderSearch() {
    const q = headerQuery.trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  const SORT_LABELS: Record<SortKey, string> = {
    featured: "Featured",
    "price-asc": "Price: Low to high",
    "price-desc": "Price: High to low",
    "name-asc": "Name: A–Z",
  };

  return (
    <div className="flex w-full flex-col gap-6 px-5 py-6 md:gap-8 md:px-10 md:py-8 lg:gap-10 lg:px-20 lg:py-10">
      {/* Search header */}
      <div className="flex w-full flex-col gap-6">
        <div className="flex items-center gap-2 text-sm">
          <Link href="/" className="text-[var(--color-text-tertiary,#717784)]">
            Home
          </Link>
          <span className="text-[var(--color-text-disabled,#99a0ae)]">/</span>
          <span className="font-medium text-[var(--color-text-primary,#181b25)]">{breadcrumb}</span>
        </div>

        <div className="flex w-full flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="flex flex-col gap-[6px]">
            <h1 className="font-display text-[24px] font-medium md:text-[28px] tracking-[-0.28px] text-[var(--color-greyscale-900,#0c0a20)]">
              {title}
            </h1>
            <p className="text-sm text-[var(--color-text-secondary,#525866)] md:text-base">{description}</p>
          </div>

          <div className="flex w-full items-center gap-3 rounded-full lg:w-[520px] lg:shrink-0 border border-[var(--color-border-default,#e1e4ea)] bg-[var(--color-background-secondary,#f5f7fa)] py-[6px] pl-5 pr-[6px]">
            <SearchNormal1 size={20} variant="Linear" className="shrink-0 text-[var(--color-greyscale-900,#0c0a20)]" />
            <input
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitHeaderSearch()}
              placeholder="Search attar, books, panjabi, gift boxes…"
              className="min-w-0 flex-1 bg-transparent text-base text-[var(--color-text-primary,#181b25)] placeholder:text-[var(--color-text-tertiary,#717784)] focus:outline-none"
            />
            <button
              type="button"
              onClick={submitHeaderSearch}
              className="shrink-0 rounded-full bg-[var(--color-brand-background,#89122e)] px-4 py-2.5 text-sm md:py-3 md:text-base font-medium text-white"
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex w-full flex-col items-start gap-4 lg:flex-row lg:gap-10">
        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          className="flex w-full items-center justify-between rounded-full border border-[var(--color-border-default,#e1e4ea)] bg-[var(--color-background-secondary,#f5f7fa)] px-5 py-3 text-sm font-medium text-[var(--color-text-primary,#181b25)] lg:hidden"
        >
          <span>
            Filters{activeFilters.length > 0 ? ` (${activeFilters.length})` : ""}
          </span>
          <span aria-hidden>{filtersOpen ? "−" : "+"}</span>
        </button>
        {/* Filters */}
        <aside className={`${filtersOpen ? "block" : "hidden"} w-full lg:block lg:w-[280px] lg:shrink-0 overflow-hidden rounded-[20px] border border-[var(--color-border-default,#e1e4ea)] shadow-[0px_2px_4px_0px_rgba(27,28,29,0.04)]`}>
          <div className="flex items-center justify-between border-b border-[var(--color-border-default,#e1e4ea)] bg-[var(--color-background-secondary,#f5f7fa)] px-5 py-3">
            <span className="text-[18px] font-medium text-[var(--color-text-primary,#181b25)]">Filters</span>
            <button
              type="button"
              onClick={clearAll}
              className="text-sm font-medium text-[var(--color-brand-text,#750d2e)]"
            >
              Clear all
            </button>
          </div>

          <FilterGroup title="Category">
            <div className="flex w-full flex-col gap-[14px]">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/category/${c.slug}`}
                  className="flex w-full items-center gap-[10px]"
                >
                  <Checkbox checked={c.slug === activeCategorySlug} />
                  <span className="flex-1 text-sm text-[var(--color-text-secondary,#525866)]">{c.name}</span>
                  <span className="text-xs font-medium text-[var(--color-text-tertiary,#717784)]">{c.count}</span>
                </Link>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup title="Price">
            <div className="flex w-full flex-col gap-[14px]">
              <div className="relative h-5 w-full">
                <div className="absolute top-[8px] h-1 w-full rounded-full bg-[var(--color-border-default,#e1e4ea)]" />
                <div
                  className="absolute top-[8px] h-1 rounded-full bg-[var(--color-brand-background,#89122e)]"
                  style={{
                    left: `${((minPrice - bounds.min) / rangeSpan) * 100}%`,
                    right: `${100 - ((maxPrice - bounds.min) / rangeSpan) * 100}%`,
                  }}
                />
                <input
                  type="range"
                  min={bounds.min}
                  max={bounds.max}
                  value={minPrice}
                  onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice))}
                  className="price-range-thumb absolute inset-0 w-full appearance-none bg-transparent"
                />
                <input
                  type="range"
                  min={bounds.min}
                  max={bounds.max}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice))}
                  className="price-range-thumb absolute inset-0 w-full appearance-none bg-transparent"
                />
              </div>
              <div className="flex w-full items-center gap-3">
                <div className="flex flex-1 flex-col gap-[2px] rounded-[8px] border border-[var(--color-border-default,#e1e4ea)] px-3 py-2">
                  <span className="text-xs text-[var(--color-text-tertiary,#717784)]">Min</span>
                  <span className="text-sm text-[var(--color-text-primary,#181b25)]">{formatBDT(minPrice)}</span>
                </div>
                <div className="flex flex-1 flex-col gap-[2px] rounded-[8px] border border-[var(--color-border-default,#e1e4ea)] px-3 py-2">
                  <span className="text-xs text-[var(--color-text-tertiary,#717784)]">Max</span>
                  <span className="text-sm text-[var(--color-text-primary,#181b25)]">{formatBDT(maxPrice)}</span>
                </div>
              </div>
            </div>
          </FilterGroup>

          <FilterGroup title="Shop by moment">
            <div className="flex w-full flex-wrap gap-2">
              {MOMENT_CHIPS.map((moment) => {
                const active = selectedMoments.includes(moment);
                return (
                  <button
                    key={moment}
                    type="button"
                    onClick={() =>
                      setSelectedMoments((m) => (active ? m.filter((x) => x !== moment) : [...m, moment]))
                    }
                    className={`rounded-full border px-3 py-[6px] text-sm transition-colors ${
                      active
                        ? "border-[var(--color-brand-background,#89122e)] bg-[var(--color-status-success-background-subtle,#fdf1f4)] text-[var(--color-brand-text,#750d2e)]"
                        : "border-[var(--color-border-default,#e1e4ea)] text-[var(--color-text-secondary,#525866)]"
                    }`}
                  >
                    {moment}
                  </button>
                );
              })}
            </div>
          </FilterGroup>

          <FilterGroup title="Availability">
            <div className="flex w-full flex-col gap-[14px]">
              <button
                type="button"
                onClick={() => setInStockOnly((v) => !v)}
                className="flex w-full items-center gap-[10px]"
              >
                <Checkbox checked={inStockOnly} />
                <span className="flex-1 text-left text-sm text-[var(--color-text-secondary,#525866)]">
                  In stock
                </span>
                <span className="text-xs font-medium text-[var(--color-text-tertiary,#717784)]">
                  {products.filter((p) => p.inStock).length}
                </span>
              </button>
            </div>
          </FilterGroup>
        </aside>

        {/* Results */}
        <div className="flex w-full min-w-0 flex-1 flex-col gap-6">
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <span className="text-sm text-[var(--color-text-secondary,#525866)]">
                Showing {filtered.length} of {products.length}
                {inStockOnly ? " in stock" : ""}
              </span>
              {activeFilters.map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={f.clear}
                  className="flex items-center gap-[6px] rounded-full bg-[var(--color-background-secondary,#f5f7fa)] py-[6px] pl-3 pr-2 text-xs font-medium text-[var(--color-text-primary,#181b25)]"
                >
                  {f.label}
                  <span aria-hidden>✕</span>
                </button>
              ))}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-[var(--color-border-default,#e1e4ea)] py-[10px] pl-4 pr-3 text-sm"
              >
                <span className="text-[var(--color-text-tertiary,#717784)]">Sort by:</span>
                <span className="font-medium text-[var(--color-text-primary,#181b25)]">{SORT_LABELS[sort]}</span>
                <ArrowDown2 size={16} variant="Linear" className="text-[var(--color-text-tertiary,#717784)]" />
              </button>
              {sortOpen && (
                <div className="absolute right-0 top-full z-10 mt-2 w-[200px] overflow-hidden rounded-[14px] border border-[var(--color-border-default,#e1e4ea)] bg-white py-1 shadow-[0px_12px_24px_0px_rgba(26,5,15,0.1)]">
                  {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSort(key);
                        setSortOpen(false);
                      }}
                      className={`block w-full px-4 py-2 text-left text-sm ${
                        sort === key
                          ? "bg-[var(--color-status-success-background-subtle,#fdf1f4)] text-[var(--color-brand-text,#750d2e)]"
                          : "text-[var(--color-text-secondary,#525866)]"
                      }`}
                    >
                      {SORT_LABELS[key]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="flex w-full flex-col items-center justify-center gap-2 rounded-[20px] bg-[var(--color-background-secondary,#f5f7fa)] py-24 text-center">
              <p className="text-base font-medium text-[var(--color-text-primary,#181b25)]">No products match these filters.</p>
              <button type="button" onClick={clearAll} className="text-sm font-medium text-[var(--color-brand-text,#750d2e)]">
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid w-full grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-6">
              {filtered.map((product) => (
                <ListingCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
