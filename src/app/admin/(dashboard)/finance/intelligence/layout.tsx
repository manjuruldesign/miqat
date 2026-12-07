import { SectionTabs } from "@/components/admin/finance/section-tabs";
import { PageHeader } from "@/components/admin/finance/ui";

const TABS = [
  { href: "/admin/finance/intelligence", label: "Risks" },
  { href: "/admin/finance/intelligence/forecast", label: "Cash forecast" },
  { href: "/admin/finance/intelligence/working-capital", label: "Working capital" },
  { href: "/admin/finance/intelligence/inventory", label: "Inventory risk" },
  { href: "/admin/finance/intelligence/budget", label: "Budget" },
  { href: "/admin/finance/intelligence/targets", label: "Targets" },
  { href: "/admin/finance/intelligence/capital", label: "Capital & profit" },
  { href: "/admin/finance/intelligence/campaigns", label: "Campaigns" },
  { href: "/admin/finance/intelligence/break-even", label: "Break-even" },
];

export default function IntelligenceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <PageHeader
        title="Business intelligence"
        description="Risks, forecasts and planning built on your ledger, orders and stock."
        basis="Every figure links back to recorded transactions or to an assumption you set in Finance settings. Forecasts and scenarios are labelled as estimates."
      />
      <SectionTabs label="Business intelligence" tabs={TABS} />
      {children}
    </div>
  );
}
