import { SectionTabs } from "@/components/admin/finance/section-tabs";

/** Financial overview section: the command centre plus statements, cash flow, intelligence, reports and accounts. */
const TABS = [
  { href: "/admin/finance", label: "Overview" },
  { href: "/admin/finance/profit-loss", label: "Profit & loss" },
  { href: "/admin/finance/cash-flow", label: "Cash flow" },
  { href: "/admin/finance/intelligence", label: "Business intelligence" },
  { href: "/admin/finance/reports", label: "Reports & statements" },
  { href: "/admin/finance/accounts", label: "Accounts" },
];

export default function FinanceOverviewSection({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[var(--spacing-xl)]">
      <SectionTabs label="Financial overview" tabs={TABS} />
      {children}
    </div>
  );
}
