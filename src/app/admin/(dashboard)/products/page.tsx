import Link from "next/link";
import { Add, SearchNormal1, Box1 } from "@/lib/iconsax";
import { ListBody, ListPagination, paginate } from "@/components/admin/list-frame";
import { countProductsByCategory, listCategories, listProducts, type ProductStatus } from "@/lib/catalog/queries";
import { cn } from "@/lib/cn";
import { LinkButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { EmptyState } from "@/components/admin/empty-state";
import { formatBDT } from "@/lib/dashboard/format";

const STATUS_TONE: Record<ProductStatus, BadgeTone> = {
  draft: "neutral",
  active: "success",
  archived: "warning",
};

function priceRange(min: number | null, max: number | null) {
  if (min === null || max === null) return "—";
  if (min === max) return formatBDT(min);
  return `${formatBDT(min)} – ${formatBDT(max)}`;
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; category?: string; page?: string }>;
}) {
  const params = await searchParams;
  const search = (params.q ?? "").trim();
  const status = (params.status as ProductStatus | "all") ?? "all";

  const [{ rows: categories }, counts] = await Promise.all([listCategories(), countProductsByCategory()]);

  // One category at a time. Tabs follow the storefront menu order; uncategorised products get their own tab.
  type Tab = { key: string; id: string; label: string; count: number; hidden: boolean };
  const tabs: Tab[] = categories.map((c) => ({
    key: c.slug,
    id: c.id,
    label: c.name,
    count: counts[c.id] ?? 0,
    hidden: !c.show_in_menu,
  }));
  if (counts.none) tabs.push({ key: "uncategorised", id: "none", label: "Uncategorised", count: counts.none, hidden: false });

  // "all" is only allowed while searching, so the full catalogue never loads at once.
  const searchingAll = params.category === "all" && Boolean(search);
  const activeTab =
    tabs.find((t) => t.key === params.category || t.id === params.category) ?? tabs.find((t) => t.count > 0) ?? tabs[0] ?? null;

  const { rows, error } =
    activeTab || searchingAll
      ? await listProducts({ search, status, categoryId: searchingAll ? "all" : activeTab!.id })
      : { rows: [], error: null };

  const hasFilters = Boolean(search) || status !== "all";
  const { page, pages, total, rows: shown } = paginate(rows, params.page);
  const pageHref = (n: number) => {
    const q = new URLSearchParams();
    if (params.category) q.set("category", params.category);
    else if (activeTab) q.set("category", activeTab.key);
    if (search) q.set("q", search);
    if (status !== "all") q.set("status", status);
    if (n > 1) q.set("page", String(n));
    return `/admin/products?${q.toString()}`;
  };
  const scopeKey = searchingAll ? "all" : activeTab?.key;

  function tabHref(key: string) {
    const q = new URLSearchParams({ category: key });
    if (status !== "all") q.set("status", status);
    return `/admin/products?${q.toString()}`;
  }

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--spacing-lg)]">
        <div>
          <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
            Products
          </h1>
          <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
            Manage your catalog, variants, and pricing.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LinkButton href="/admin/products/categories" size="small" variant="secondary">
            Categories
          </LinkButton>
          <LinkButton href={activeTab && activeTab.id !== "none" ? `/admin/products/new?category=${activeTab.key}` : "/admin/products/new"} size="small">
            <Add size={18} color="currentColor" />
            Add product
          </LinkButton>
        </div>
      </div>

      {tabs.length > 0 ? (
        <nav aria-label="Product categories" className="-mx-1 flex gap-[var(--spacing-xs)] overflow-x-auto px-1 pb-1">
          {tabs.map((t) => {
            const active = !searchingAll && t.key === activeTab?.key;
            return (
              <Link
                key={t.key}
                href={tabHref(t.key)}
                aria-current={active ? "page" : undefined}
                title={t.hidden ? "Hidden from the storefront menu" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-[var(--spacing-md)] whitespace-nowrap rounded-[var(--radius-full)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[length:var(--text-sm)] font-medium leading-[var(--leading-sm)] tracking-[-0.1px] transition-colors",
                  active
                    ? "bg-[var(--color-brand-50)] text-[var(--color-brand-text)]"
                    : "bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)]",
                  t.count === 0 && !active && "text-[var(--color-text-tertiary)]"
                )}
              >
                {t.label}
                <span
                  className={cn(
                    "rounded-[var(--radius-full)] px-[6px] py-[var(--spacing-xxs)] text-[length:var(--text-xs)] leading-[var(--leading-xs)]",
                    active
                      ? "bg-[var(--color-brand-bg)] text-[var(--color-brand-on-brand)]"
                      : "bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)]"
                  )}
                >
                  {t.count}
                </span>
                {t.hidden ? <span className="sr-only">(hidden from menu)</span> : null}
              </Link>
            );
          })}
        </nav>
      ) : null}

      <form className="flex flex-wrap items-center gap-[var(--spacing-md)]" method="get">
        {scopeKey ? <input type="hidden" name="category" value={scopeKey} /> : null}
        <Input
          name="q"
          defaultValue={search}
          placeholder={searchingAll || !activeTab ? "Search all products" : `Search in ${activeTab.label}`}
          leadingIcon={<SearchNormal1 size={18} color="currentColor" />}
          containerClassName="w-full max-w-[280px]"
        />
        <Select
          name="status"
          defaultValue={status}
          containerClassName="w-[160px]"
          options={[
            { value: "all", label: "All statuses" },
            { value: "draft", label: "Draft" },
            { value: "active", label: "Active" },
            { value: "archived", label: "Archived" },
          ]}
        />
        <button
          type="submit"
          className="h-12 whitespace-nowrap rounded-[var(--radius-full)] border border-[var(--color-border-default)] px-[var(--spacing-xl)] text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-secondary)]"
        >
          Apply
        </button>
        {hasFilters && (
          <LinkButton href={activeTab ? tabHref(activeTab.key) : "/admin/products"} variant="tertiary" size="xsmall">
            Clear filters
          </LinkButton>
        )}
      </form>

      {search ? (
        <p className="-mt-[var(--spacing-md)] text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
          {searchingAll ? (
            <>
              Showing matches for &ldquo;{search}&rdquo; across all categories.{" "}
              {activeTab ? (
                <Link href={tabHref(activeTab.key)} className="font-medium text-[var(--color-brand-text)] hover:underline">
                  Back to {activeTab.label}
                </Link>
              ) : null}
            </>
          ) : activeTab ? (
            <>
              Showing matches in {activeTab.label}.{" "}
              <Link
                href={`/admin/products?${new URLSearchParams({ category: "all", q: search, ...(status !== "all" ? { status } : {}) }).toString()}`}
                className="font-medium text-[var(--color-brand-text)] hover:underline"
              >
                Search all categories
              </Link>
            </>
          ) : null}
        </p>
      ) : null}

      <section className="overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)]">
        <ListBody empty={Boolean(error) || rows.length === 0}>
        {error ? (
          <EmptyState
            icon={Box1}
            title="Couldn't load products"
            description={error}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={Box1}
            title={
              hasFilters
                ? "No products match these filters"
                : activeTab
                  ? `No products in ${activeTab.label} yet`
                  : "No products yet"
            }
            description={
              hasFilters
                ? "Try a different search term or clear the filters."
                : "Add a product to this category to see it here."
            }
            actionLabel={hasFilters ? undefined : "Add product"}
            actionHref={hasFilters ? undefined : activeTab && activeTab.id !== "none" ? `/admin/products/new?category=${activeTab.key}` : "/admin/products/new"}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--color-border-default)] text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Product</th>
                  {searchingAll ? <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Category</th> : null}
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Status</th>
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Variants</th>
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Price</th>
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Stock</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-[var(--color-border-default)] text-[length:var(--text-sm)] text-[var(--color-text-primary)] last:border-b-0 hover:bg-[var(--color-bg-secondary)]"
                  >
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)]">
                      <Link href={`/admin/products/${p.id}`} className="font-medium hover:text-[var(--color-brand-text)]">
                        {p.name}
                      </Link>
                    </td>
                    {searchingAll ? (
                      <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                        {p.categoryName ?? "—"}
                      </td>
                    ) : null}
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)]">
                      <Badge tone={STATUS_TONE[p.status]} className="capitalize">
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                      {p.activeVariantCount}/{p.variantCount} active
                    </td>
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                      {priceRange(p.minPrice, p.maxPrice)}
                    </td>
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                      {p.stockOnHand}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </ListBody>
        <ListPagination page={page} pages={pages} total={total} noun="product" hrefFor={pageHref} />
      </section>
    </div>
  );
}
