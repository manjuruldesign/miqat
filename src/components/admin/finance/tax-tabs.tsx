"use client";

import { SectionTabs } from "@/components/admin/finance/section-tabs";

const TABS = [
  { href: "/admin/finance/tax", label: "Overview" },
  { href: "/admin/finance/tax/income", label: "Income tax" },
  { href: "/admin/finance/tax/vat", label: "VAT" },
  { href: "/admin/finance/tax/purchases", label: "Purchase VAT" },
  { href: "/admin/finance/tax/sales", label: "Sales VAT" },
  { href: "/admin/finance/tax/calendar", label: "Calendar" },
  { href: "/admin/finance/tax/documents", label: "Documents" },
  { href: "/admin/finance/tax/reports", label: "Reports" },
  { href: "/admin/finance/tax/profile", label: "Tax profile" },
  { href: "/admin/finance/tax/rules", label: "Tax rules" },
];

export function TaxTabs() {
  return <SectionTabs label="Tax and compliance" tabs={TABS} />;
}
