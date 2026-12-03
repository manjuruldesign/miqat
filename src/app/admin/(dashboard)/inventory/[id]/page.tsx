import { notFound } from "next/navigation";
import { getBatchDetail } from "@/lib/inventory/queries";
import { AdjustBatchForm } from "@/components/admin/inventory/adjust-batch-form";

export default async function AdjustBatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { batch, error } = await getBatchDetail(id);

  if (error || !batch) notFound();

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <div>
        <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
          {batch.variantLabel}
        </h1>
        <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
          Inventory batch received {new Date(batch.purchaseDate).toLocaleDateString()}
        </p>
      </div>
      <AdjustBatchForm batch={batch} />
    </div>
  );
}
