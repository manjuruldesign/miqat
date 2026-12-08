import { BreakEvenCalculator } from "@/components/admin/finance/bi-forms";
import { PageHeader } from "@/components/admin/finance/ui";
import { getBreakEvenBaseline } from "@/lib/finance/bi";
import { fmtDate } from "@/lib/finance/period";

export default async function BreakEvenPage() {
  const b = await getBreakEvenBaseline();
  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <PageHeader
        title="Break-even"
        description="How much you need to sell to cover your fixed costs."
        basis="The starting figures come from your recent ledger. Change any input to test a scenario; nothing here is saved or posted."
      />
      <BreakEvenCalculator baseline={{ ...b, from: fmtDate(b.from), to: fmtDate(b.to) }} />
    </div>
  );
}
