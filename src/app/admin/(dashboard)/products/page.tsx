import Link from "next/link";
import { Add, SearchNormal1, Box1 } from "@/lib/iconsax";
import { listCategories, listProducts, type ProductStatus } from "@/lib/catalog/queries";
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
  searchParams: Promise<{ q?: string; status?: string; category?: string }>;
}) {
  const params = await searchParams;
  const search = params.q ?? "";
  const status = (params.status as ProductStatus | "all") ?? "all";
  const categoryId = params.category ?? "all";

  const [{ rows, error }, { rows: categories }] = await Promise.all([
    listProducts({ search, status, categoryId }),
    listCategories(),
  ]);

  const hasFilters = Boolean(search) || status !== "all" || categoryId !== "all";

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
          <LinkButton href="/admin/products/new" size="small">
            <Add size={18} color="currentColor" />
            Add product
          </LinkButton>
        </div>
      </div>

      <form className="flex flex-wrap items-center gap-[var(--spacing-md)]" method="get">
        <Input
          name="q"
          defaultValue={search}
          placeholder="Search products"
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
        <Select
          name="category"
          defaultValue={categoryId}
          containerClassName="w-[180px]"
          options={[
            { value: "all", label: "All categories" },
            ...categories.map((c) => ({ value: c.id, label: c.name })),
          ]}
        />
        <button
          type="submit"
          className="h-10 rounded-[var(--radius-full)] border border-[var(--color-border-default)] px-[var(--spacing-xl)] text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-secondary)]"
        >
          Apply
        </button>
        {hasFilters && (
          <LinkButton href="/admin/products" variant="tertiary" size="xsmall">
            Clear filters
          </LinkButton>
        )}
      </form>

      {error ? (
        <EmptyState
          icon={Box1}
          title="Couldn't load products"
          description={error}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={Box1}
          title={hasFilters ? "No products match these filters" : "No products yet"}
          description={
            hasFilters
              ? "Try a different search term or clear the filters."
              : "Add your first product to start building the catalog."
          }
          actionLabel={hasFilters ? undefined : "Add product"}
          actionHref={hasFilters ? undefined : "/admin/products/new"}
        />
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)]">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[var(--color-border-default)] text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Product</th>
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Category</th>
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Status</th>
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Variants</th>
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Price</th>
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Stock</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-[var(--color-border-default)] text-[length:var(--text-sm)] text-[var(--color-text-primary)] last:border-b-0 hover:bg-[var(--color-bg-secondary)]"
                >
                  <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)]">
                    <Link href={`/admin/products/${p.id}`} className="font-medium hover:text-[var(--color-brand-text)]">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                    {p.categoryName ?? "—"}
                  </td>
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
    </div>
  );
}
