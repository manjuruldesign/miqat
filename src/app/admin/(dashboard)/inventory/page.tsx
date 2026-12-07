import Link from "next/link";
import { Add, Archive } from "@/lib/iconsax";
import { ListBody, ListPagination, paginate } from "@/components/admin/list-frame";
import { listBatches, listSuppliers, listVariantOptions } from "@/lib/inventory/queries";
import { LinkButton } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/admin/empty-state";
import { formatBDT } from "@/lib/dashboard/format";

export default async function AdminInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ variant?: string; supplier?: string; low?: string; page?: string }>;
}) {
  const params = await searchParams;
  const variantId = params.variant ?? "all";
  const supplierId = params.supplier ?? "all";
  const lowStockOnly = params.low === "1";

  const [{ rows, error }, { rows: variants }, { rows: suppliers }] = await Promise.all([
    listBatches({ variantId, supplierId, lowStockOnly }),
    listVariantOptions(),
    listSuppliers(),
  ]);

  const hasFilters = variantId !== "all" || supplierId !== "all" || lowStockOnly;
  const totalStockValue = rows.reduce((sum, r) => sum + r.stockValue, 0);
  const { page, pages, total, rows: shown } = paginate(rows, params.page);
  const pageHref = (n: number) => {
    const q = new URLSearchParams();
    if (variantId !== "all") q.set("variant", variantId);
    if (supplierId !== "all") q.set("supplier", supplierId);
    if (lowStockOnly) q.set("low", "1");
    if (n > 1) q.set("page", String(n));
    const str = q.toString();
    return `/admin/inventory${str ? `?${str}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--spacing-lg)]">
        <div>
          <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
            Inventory
          </h1>
          <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
            Stock on hand by batch, with landed cost per unit.
          </p>
        </div>
        <LinkButton href="/admin/inventory/new" size="small">
          <Add size={18} color="currentColor" />
          Receive stock
        </LinkButton>
      </div>

      <div className="rounded-[var(--radius-2xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
        Stock on hand across {rows.length} batch{rows.length === 1 ? "" : "es"} is worth{" "}
        <span className="font-medium text-[var(--color-text-primary)]">{formatBDT(totalStockValue)}</span>.
      </div>

      <form className="flex flex-wrap items-end gap-[var(--spacing-md)]" method="get">
        <Select
          name="variant"
          defaultValue={variantId}
          containerClassName="w-[240px]"
          options={[{ value: "all", label: "All variants" }, ...variants.map((v) => ({ value: v.id, label: v.label }))]}
        />
        <Select
          name="supplier"
          defaultValue={supplierId}
          containerClassName="w-[200px]"
          options={[
            { value: "all", label: "All suppliers" },
            ...suppliers.map((s) => ({ value: s.id, label: s.name })),
          ]}
        />
        <label className="flex h-12 items-center gap-2 rounded-[var(--radius-full)] border border-[var(--color-border-default)] px-[var(--spacing-lg)]">
          <Checkbox name="low" value="1" defaultChecked={lowStockOnly} />
          <span className="text-[length:var(--text-sm)] text-[var(--color-text-primary)]">Low stock only</span>
        </label>
        <button
          type="submit"
          className="h-10 rounded-[var(--radius-full)] border border-[var(--color-border-default)] px-[var(--spacing-xl)] text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-secondary)]"
        >
          Apply
        </button>
        {hasFilters && (
          <LinkButton href="/admin/inventory" variant="tertiary" size="xsmall">
            Clear filters
          </LinkButton>
        )}
      </form>

      <section className="overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)]">
        <ListBody empty={Boolean(error) || rows.length === 0}>
        {error ? (
          <EmptyState icon={Archive} title="Couldn't load inventory" description={error} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={Archive}
            title={hasFilters ? "No batches match these filters" : "No inventory yet"}
            description={
              hasFilters
                ? "Try a different variant or supplier, or clear the filters."
                : "Receive your first batch of stock to start tracking inventory."
            }
            actionLabel={hasFilters ? undefined : "Receive stock"}
            actionHref={hasFilters ? undefined : "/admin/inventory/new"}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--color-border-default)] text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Variant</th>
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Supplier</th>
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Purchased</th>
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Remaining</th>
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Damaged</th>
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Landed cost</th>
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Stock value</th>
                  <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-[var(--color-border-default)] text-[length:var(--text-sm)] text-[var(--color-text-primary)] last:border-b-0 hover:bg-[var(--color-bg-secondary)]"
                  >
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)]">
                      <Link href={`/admin/inventory/${b.id}`} className="font-medium hover:text-[var(--color-brand-text)]">
                        {b.productName}
                        {b.variantLabel ? ` — ${b.variantLabel}` : ""}
                      </Link>
                      <div className="text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">{b.skuCode}</div>
                    </td>
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                      {b.supplierName ?? "—"}
                    </td>
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                      {b.purchaseQuantity}
                    </td>
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)]">
                      <span className="flex items-center gap-2">
                        {b.remainingQuantity}
                        {b.lowStock && <Badge tone="warning">Low stock</Badge>}
                      </span>
                    </td>
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                      {b.damagedQuantity}
                    </td>
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                      {formatBDT(b.landedUnitCost)}
                    </td>
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                      {formatBDT(b.stockValue)}
                    </td>
                    <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                      {new Date(b.purchaseDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </ListBody>
        <ListPagination page={page} pages={pages} total={total} noun="batch" hrefFor={pageHref} />
      </section>
    </div>
  );
}
