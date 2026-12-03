import { listSuppliers, listVariantOptions } from "@/lib/inventory/queries";
import { ReceiveStockForm } from "@/components/admin/inventory/receive-stock-form";

export default async function ReceiveStockPage() {
  const [{ rows: variants }, { rows: suppliers }] = await Promise.all([
    listVariantOptions(),
    listSuppliers(),
  ]);

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <div>
        <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
          Receive stock
        </h1>
        <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
          Log a new inventory batch and its landed cost.
        </p>
      </div>
      <ReceiveStockForm variants={variants} suppliers={suppliers} />
    </div>
  );
}
