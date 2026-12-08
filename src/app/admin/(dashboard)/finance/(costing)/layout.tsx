import { SectionTabs } from "@/components/admin/finance/section-tabs";

/** Cost & pricing section: what each product really costs, what it earns, and where it breaks even. */
const TABS = [
  { href: "/admin/finance/costing", label: "Product costs" },
  { href: "/admin/finance/costing/break-even", label: "Break-even" },
];

export default function FinanceCostingSection({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[var(--spacing-xl)]">
      <SectionTabs label="Cost & pricing" tabs={TABS} />
      {children}
    </div>
  );
}
