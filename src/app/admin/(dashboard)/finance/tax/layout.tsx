import { TaxTabs } from "@/components/admin/finance/tax-tabs";
import { PageHeader } from "@/components/admin/finance/ui";

export default function TaxLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <PageHeader
        title="Tax & compliance"
        description="Records, estimates and deadlines for your accountant and your own planning."
        basis="Estimates use the tax rules you enter and are never posted to the ledger. MIQAT doesn't file returns or give tax advice; confirm figures with your accountant."
      />
      <TaxTabs />
      {children}
    </div>
  );
}
