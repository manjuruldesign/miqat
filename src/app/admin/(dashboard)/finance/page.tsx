import Link from "next/link";
import { cn } from "@/lib/cn";
import { KpiCard } from "@/components/admin/dashboard/kpi-card";
import { LinkButton } from "@/components/ui/button";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { PeriodFilter } from "@/components/admin/finance/period-filter";
import { PairBarChart, ShareBars } from "@/components/admin/finance/charts";
import { CardTitle, FCARD, PageHeader, TextLink } from "@/components/admin/finance/ui";
import {
  countDrafts,
  countPartialOrders,
  getCashFlow,
  getExpenseBreakdown,
  getFinanceSettings,
  getInventoryValuation,
  getPositions,
  getProfitAndLoss,
  getProfitSeries,
} from "@/lib/finance/queries";
import { buildAlerts, healthFrom, type Severity } from "@/lib/finance/alerts";
import { complianceDue, getIncomeTaxSummary } from "@/lib/finance/tax-queries";
import { taxYearLabel } from "@/lib/finance/tax";
import { changePct, formatTaka, EXPENSE_GROUP_LABEL } from "@/lib/finance/types";
import { defaultGranularity, dhakaToday, resolvePeriod, type Granularity } from "@/lib/finance/period";
import {
  Add,
  Bank,
  Box1,
  Chart,
  DollarCircle,
  EmptyWallet,
  MoneyRecive,
  MoneySend,
  PercentageCircle,
  ReceiptText,
  Setting2,
  TrendUp,
  Wallet,
} from "@/lib/iconsax";

const SEVERITY_TONE: Record<Severity, BadgeTone> = { critical: "error", high: "error", medium: "warning", low: "neutral" };
const GROUPS: { value: Granularity; label: string }[] = [
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

export default async function FinanceOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; from?: string; to?: string; group?: string }>;
}) {
  const params = await searchParams;
  const settings = await getFinanceSettings();
  const period = resolvePeriod(params, settings.fiscalYearStartMonth);
  const today = dhakaToday();
  const asOf = period.to > today ? today : period.to;
  const group = (GROUPS.some((g) => g.value === params.group) ? params.group : defaultGranularity(period.from, period.to)) as Granularity;

  const [pnl, positions, todayPositions, series, breakdown, cash, stock, drafts, partial, tax, due] = await Promise.all([
    getProfitAndLoss(period.from, period.to, period.prevFrom, period.prevTo),
    getPositions(asOf, period.prevTo),
    asOf === today ? null : getPositions(today, today),
    getProfitSeries(period.from, period.to, group),
    getExpenseBreakdown(period.from, period.to),
    getCashFlow(period.from, period.to, group),
    getInventoryValuation(),
    countDrafts(),
    countPartialOrders(),
    getIncomeTaxSummary(),
    complianceDue(),
  ]);
  const cur = pnl.current;
  const prev = pnl.previous;
  const pos = positions.current;
  const ppos = positions.previous;
  const now = (todayPositions ?? positions).current;

  const alerts = buildAlerts({
    today: now,
    current: cur,
    previous: prev,
    periodLabel: period.label,
    prevLabel: period.prevLabel,
    settings,
    stockValuation: stock.totals.unsold,
    drafts,
    partialOrders: partial,
    compliance: due,
  });
  const health = healthFrom(alerts);

  const totalExpenses = cur.cogs + cur.opex + cur.otherExpenses + cur.incomeTax;
  const prevExpenses = prev.cogs + prev.opex + prev.otherExpenses + prev.incomeTax;
  const vs = `vs ${period.prevLabel}`;
  const at = `as of ${asOf === today ? "today" : asOf}`;
  const pq = new URLSearchParams({ period: period.key, ...(period.key === "custom" ? { from: period.from, to: period.to } : {}) }).toString();

  const kpis = [
    { label: "Total revenue", icon: DollarCircle, value: cur.netSales + cur.otherIncome, prev: prev.netSales + prev.otherIncome, href: `/admin/finance/profit-loss?${pq}`, deltaLabel: vs },
    { label: "Total expenses", icon: MoneySend, value: totalExpenses, prev: prevExpenses, href: `/admin/finance/expenses?${pq}`, deltaLabel: vs, down: true },
    { label: "Gross profit", icon: TrendUp, value: cur.grossProfit, prev: prev.grossProfit, href: `/admin/finance/profit-loss?${pq}`, deltaLabel: vs },
    { label: "Net profit", icon: PercentageCircle, value: cur.netProfit, prev: prev.netProfit, href: `/admin/finance/profit-loss?${pq}`, deltaLabel: vs },
    { label: "Available cash", icon: Wallet, value: pos.availableCash, prev: ppos.availableCash, href: `/admin/finance/cash-flow?${pq}`, deltaLabel: at },
    { label: "Bank balance", icon: Bank, value: pos.bankBalance, prev: ppos.bankBalance, href: `/admin/finance/accounts`, deltaLabel: at },
    { label: "Inventory value", icon: Box1, value: pos.inventory, prev: ppos.inventory, href: `/admin/finance/inventory`, deltaLabel: at },
    { label: "Receivables", icon: MoneyRecive, value: pos.receivables + pos.pendingCod, prev: ppos.receivables + ppos.pendingCod, href: `/admin/finance/cash-flow?${pq}`, deltaLabel: "incl. COD with couriers" },
    { label: "Payables", icon: ReceiptText, value: pos.payables, prev: ppos.payables, href: `/admin/finance/transactions?kind=supplier_payment`, deltaLabel: at, down: true },
  ];

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <PageHeader
        title="Financial overview"
        description={period.label}
        basis="Accrual basis: an order counts as a sale when it's delivered. Cash flow shows money actually received and paid."
        actions={
          <>
            <LinkButton href="/admin/finance/accounts" size="small" variant="secondary">
              <Wallet size={18} color="currentColor" />
              Accounts
            </LinkButton>
            <LinkButton href="/admin/finance/settings" size="small" variant="secondary" iconOnly aria-label="Finance settings">
              <Setting2 size={18} color="currentColor" />
            </LinkButton>
            <LinkButton href="/admin/finance/transactions/new" size="small">
              <Add size={18} color="currentColor" />
              Record transaction
            </LinkButton>
          </>
        }
      />

      <PeriodFilter
        period={period.key}
        from={period.from}
        to={period.to}
        extra={{ name: "group", value: group, label: "Group by", options: GROUPS }}
      />

      <section className={FCARD} aria-labelledby="health-title">
        <div className="flex flex-wrap items-center justify-between gap-[var(--spacing-md)]">
          <div className="flex items-center gap-[var(--spacing-md)]">
            <h2 id="health-title" className="text-[length:var(--text-md)] font-medium text-[var(--color-text-primary)]">
              Business health
            </h2>
            <Badge tone={health.status === "healthy" ? "success" : health.status === "attention" ? "warning" : "error"}>{health.label}</Badge>
          </div>
          <span className="flex items-center gap-[var(--spacing-lg)] text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
            Based on today&apos;s ledger and your thresholds in settings
            <TextLink href="/admin/finance/intelligence">Risk register</TextLink>
          </span>
        </div>
        {alerts.length === 0 ? (
          <p className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">No financial alerts right now.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-[var(--color-border-subtle)]">
            {alerts.map((a) => (
              <li key={a.id} className="flex flex-wrap items-start justify-between gap-[var(--spacing-lg)] py-[var(--spacing-lg)] first:pt-0 last:pb-0">
                <div className="flex min-w-0 flex-1 flex-col gap-[var(--spacing-xxs)]">
                  <div className="flex flex-wrap items-center gap-[var(--spacing-md)]">
                    <Badge tone={SEVERITY_TONE[a.severity]} className="capitalize">
                      {a.severity}
                    </Badge>
                    <span className="text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)]">{a.title}</span>
                  </div>
                  <p className="text-[length:var(--text-sm)] leading-[var(--leading-sm)] text-[var(--color-text-secondary)]">{a.description}</p>
                  <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">Source: {a.source}</p>
                </div>
                {a.action ? <TextLink href={a.action.href}>{a.action.label}</TextLink> : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid grid-cols-1 gap-[var(--spacing-lg)] sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className="flex rounded-[var(--radius-3xl)] outline-none transition-shadow hover:shadow-[var(--shadow-sm)] focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]">
            <KpiCard
              label={k.label}
              icon={k.icon}
              state="success"
              value={formatTaka(k.value)}
              deltaPct={changePct(k.value, k.prev)}
              deltaLabel={k.deltaLabel}
              goodWhenDown={k.down}
            />
          </Link>
        ))}
        <Link href="/admin/finance/tax/income" className="flex rounded-[var(--radius-3xl)] outline-none transition-shadow hover:shadow-[var(--shadow-sm)] focus-visible:ring-2 focus-visible:ring-[var(--color-focus-ring)]">
          <KpiCard
            label="Estimated tax liability"
            icon={Chart}
            state="success"
            value={tax.remaining === null ? "Add tax rules" : formatTaka(Math.max(0, tax.remaining))}
            deltaPct={null}
            deltaLabel={tax.remaining === null ? "No income tax rule yet" : `Estimate, ${taxYearLabel(tax.taxYear)} to date`}
          />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-[var(--spacing-lg)] xl:grid-cols-2">
        <section className={FCARD}>
          <CardTitle action={<TextLink href={`/admin/finance/profit-loss?${pq}`}>Profit & loss</TextLink>}>Revenue vs expenses</CardTitle>
          <PairBarChart
            aLabel="Revenue"
            bLabel="Expenses"
            emptyText="No revenue or expenses in this period."
            points={series.map((p) => ({ label: p.label, a: p.revenue, b: p.expenses, extra: [{ label: "Net profit", value: p.netProfit }] }))}
          />
        </section>
        <section className={FCARD}>
          <CardTitle>Profit trend</CardTitle>
          <PairBarChart
            aLabel="Gross profit"
            bLabel="Net profit"
            emptyText="No profit or loss recorded in this period."
            points={series.map((p) => ({
              label: p.label,
              a: p.grossProfit,
              b: p.netProfit,
              extra: p.revenue > 0 ? [{ label: "Net margin", value: (p.netProfit / p.revenue) * 100, pct: true }] : [],
            }))}
          />
          <div className="flex flex-wrap gap-[var(--spacing-xl)] text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
            <span>Gross margin {cur.metrics.grossMargin === null ? "—" : `${cur.metrics.grossMargin.toFixed(1)}%`}</span>
            <span>Net margin {cur.metrics.netMargin === null ? "—" : `${cur.metrics.netMargin.toFixed(1)}%`}</span>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-[var(--spacing-lg)] xl:grid-cols-2">
        <section className={FCARD}>
          <CardTitle action={<TextLink href={`/admin/finance/cash-flow?${pq}`}>Cash flow</TextLink>}>Cash movement</CardTitle>
          <dl className="grid grid-cols-2 gap-[var(--spacing-lg)] sm:grid-cols-4">
            {[
              ["Opening", cash.opening],
              ["Money in", cash.totalIn],
              ["Money out", -cash.totalOut],
              ["Closing", cash.closing],
            ].map(([l, v]) => (
              <div key={l as string}>
                <dt className="text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">{l}</dt>
                <dd className="text-[length:var(--text-md)] font-medium tabular-nums text-[var(--color-text-primary)]">{formatTaka(v as number)}</dd>
              </div>
            ))}
          </dl>
          <PairBarChart
            aLabel="Money in"
            bLabel="Money out"
            emptyText="No money moved in this period."
            points={cash.series.map((p) => ({ label: p.label, a: p.inflow, b: p.outflow, extra: [{ label: "Closing balance", value: p.closing }] }))}
          />
        </section>
        <section className={FCARD}>
          <CardTitle action={<TextLink href={`/admin/finance/expenses?${pq}`}>All expenses</TextLink>}>Where the money goes</CardTitle>
          <ShareBars
            emptyText="No expenses in this period."
            rows={breakdown.map((b) => ({
              label: b.name,
              amount: b.amount,
              note: b.group ? EXPENSE_GROUP_LABEL[b.group as keyof typeof EXPENSE_GROUP_LABEL] : undefined,
            }))}
          />
        </section>
      </div>

      <div className="grid grid-cols-1 gap-[var(--spacing-lg)] lg:grid-cols-3">
        <section className={cn(FCARD, "lg:col-span-2")}>
          <CardTitle action={<TextLink href="/admin/finance/accounts">Manage accounts</TextLink>}>Money accounts</CardTitle>
          <ul className="flex flex-col divide-y divide-[var(--color-border-subtle)]">
            {cash.accounts.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-[var(--spacing-md)] text-[length:var(--text-sm)]">
                <Link href={`/admin/finance/transactions?account=${a.id}`} className="text-[var(--color-text-primary)] hover:text-[var(--color-brand-text)]">
                  {a.name}
                </Link>
                <span className={cn("tabular-nums", a.closing < 0 ? "text-[var(--color-status-error-text)]" : "text-[var(--color-text-secondary)]")}>
                  {formatTaka(a.closing)}
                </span>
              </li>
            ))}
            <li className="flex items-center justify-between py-[var(--spacing-md)] text-[length:var(--text-sm)]">
              <span className="text-[var(--color-text-secondary)]">COD with couriers (not yet available)</span>
              <span className="tabular-nums text-[var(--color-text-secondary)]">{formatTaka(cash.pendingCod)}</span>
            </li>
          </ul>
        </section>
        <section className={FCARD}>
          <CardTitle action={<TextLink href="/admin/finance/inventory">Details</TextLink>}>Inventory value</CardTitle>
          <dl className="flex flex-col gap-[var(--spacing-md)] text-[length:var(--text-sm)]">
            {[
              ["Available stock", stock.totals.available],
              ["Reserved for orders", stock.totals.reserved],
              ["Low-stock items", stock.totals.lowStock],
              ["Damaged (written off)", stock.totals.damaged],
            ].map(([l, v]) => (
              <div key={l as string} className="flex justify-between gap-[var(--spacing-md)]">
                <dt className="text-[var(--color-text-secondary)]">{l}</dt>
                <dd className="tabular-nums text-[var(--color-text-primary)]">{formatTaka(v as number)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-[var(--spacing-md)] border-t border-[var(--color-border-subtle)] pt-[var(--spacing-md)] font-medium">
              <dt className="text-[var(--color-text-primary)]">Capital in stock</dt>
              <dd className="tabular-nums text-[var(--color-text-primary)]">{formatTaka(stock.totals.unsold)}</dd>
            </div>
          </dl>
          <p className="flex items-start gap-[var(--spacing-xs)] text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
            <EmptyWallet size={14} color="currentColor" className="mt-0.5 shrink-0" />
            Working capital tied up in stock isn&apos;t available cash.
          </p>
        </section>
      </div>
    </div>
  );
}
