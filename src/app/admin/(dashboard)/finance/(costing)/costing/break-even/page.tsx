import { BreakEvenCalculator } from "@/components/admin/finance/bi-forms";
import { getBreakEvenBaseline } from "@/lib/finance/bi";
import { fmtDate } from "@/lib/finance/period";

export default async function BreakEvenPage() {
  const b = await getBreakEvenBaseline();
  return (
    <div className="flex flex-col gap-[var(--spacing-xl)]">
      <div>
        <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">Break-even</h1>
        <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">Sales needed to cover your fixed costs</p>
      </div>
      <BreakEvenCalculator baseline={{ ...b, from: fmtDate(b.from), to: fmtDate(b.to) }} />
    </div>
  );
}
