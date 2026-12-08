import Link from "next/link";
import { Box1 } from "@/lib/iconsax";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/admin/empty-state";
import { ListBody, ListPagination, paginate } from "@/components/admin/list-frame";
import { MetricTile, PageHeader, TD, TH, TR } from "@/components/admin/finance/ui";
import { getInventoryValuation } from "@/lib/finance/queries";
import { formatTaka } from "@/lib/finance/types";

const pct = (n: number) => `${n.toFixed(1)}%`;

export default async function CostingPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const sp = await searchParams;
  const { rows } = await getInventoryValuation();

  const list = rows
    .map((r) => {
      const unitMargin = r.sellingPrice - r.avgLandedCost;
      const marginPct = r.sellingPrice > 0 ? (unitMargin / r.sellingPrice) * 100 : 0;
      const actualPerUnit = r.soldQty > 0 ? r.realizedGrossProfit / r.soldQty : null;
      return { ...r, unitMargin, marginPct, actualPerUnit };
    })
    .sort((a, b) => a.marginPct - b.marginPct);

  const priced = list.filter((r) => r.sellingPrice > 0 && r.avgLandedCost > 0);
  const belowCost = priced.filter((r) => r.unitMargin < 0).length;
  const avgMargin = priced.length ? priced.reduce((s, r) => s + r.marginPct, 0) / priced.length : null;
  const soldUnits = list.reduce((s, r) => s + r.soldQty, 0);
  const realised = list.reduce((s, r) => s + r.realizedGrossProfit, 0);

  const { page, pages, total, rows: pageRows } = paginate(list, sp.page);

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <PageHeader
        title="Product costs"
        description="What each product costs you to stock, what it sells for, and the margin left between them."
        basis="Cost is the weighted average landed cost of every batch received. Estimated margin uses today's selling price; actual margin uses the unit cost recorded on each delivered order, so past orders never change. Packaging, delivery, payment and marketing costs per order are added in the pricing calculator."
      />

      <div className="grid grid-cols-2 gap-[var(--spacing-md)] xl:grid-cols-4">
        <MetricTile label="Products with cost" value={`${priced.length} of ${list.length}`} hint="Have stock received and a selling price" />
        <MetricTile label="Average estimated margin" value={avgMargin == null ? "—" : pct(avgMargin)} hint="Before order-level costs" />
        <MetricTile label="Priced below cost" value={String(belowCost)} hint="Selling price under landed cost" />
        <MetricTile label="Actual gross profit" value={formatTaka(realised)} hint={`${soldUnits} delivered unit${soldUnits === 1 ? "" : "s"}`} />
      </div>

      <section className="overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)]">
        <ListBody empty={list.length === 0}>
          {list.length === 0 ? (
            <EmptyState
              icon={Box1}
              title="No product costs yet"
              description="Receive stock in Inventory with its landed cost, and each product's margin shows here."
              actionLabel="Receive stock"
              actionHref="/admin/inventory/new"
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-[var(--color-border-default)]">
                  <th className={TH}>Product</th>
                  <th className={`${TH} text-right`}>Selling price</th>
                  <th className={`${TH} text-right`}>Landed cost</th>
                  <th className={`${TH} text-right`}>Estimated margin</th>
                  <th className={`${TH} text-right`}>Margin %</th>
                  <th className={`${TH} text-right`}>Sold</th>
                  <th className={`${TH} text-right`}>Actual profit / unit</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((r) => (
                  <tr key={r.variantId} className={TR}>
                    <td className={TD}>
                      <Link href={`/admin/finance/inventory`} className="font-medium text-[var(--color-text-primary)] hover:underline">
                        {r.product}
                      </Link>
                      <div className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
                        {r.sku}
                        {r.label ? ` · ${r.label}` : ""}
                      </div>
                    </td>
                    <td className={`${TD} text-right tabular-nums`}>{r.sellingPrice > 0 ? formatTaka(r.sellingPrice) : "—"}</td>
                    <td className={`${TD} text-right tabular-nums`}>{r.avgLandedCost > 0 ? formatTaka(r.avgLandedCost) : "Not set"}</td>
                    <td className={`${TD} text-right tabular-nums`}>{r.avgLandedCost > 0 ? formatTaka(r.unitMargin) : "—"}</td>
                    <td className={`${TD} text-right tabular-nums`}>
                      {r.avgLandedCost > 0 && r.sellingPrice > 0 ? (
                        r.unitMargin < 0 ? <Badge tone="error">{pct(r.marginPct)}</Badge> : pct(r.marginPct)
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className={`${TD} text-right tabular-nums`}>{r.soldQty}</td>
                    <td className={`${TD} text-right tabular-nums`}>{r.actualPerUnit == null ? "—" : formatTaka(r.actualPerUnit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </ListBody>
        <ListPagination page={page} pages={pages} total={total} noun="product" hrefFor={(p) => `/admin/finance/costing?page=${p}`} />
      </section>
    </div>
  );
}
