import Link from "next/link";
import { Add, ReceiptText, SearchNormal1, DocumentText } from "@/lib/iconsax";
import { ListBody, ListPagination } from "@/components/admin/list-frame";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormDateField } from "@/components/ui/date-picker";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader, TD, TH, TR } from "@/components/admin/finance/ui";
import { ENTRY_PAGE_SIZE, getAccounts, listEntries, type EntryListFilters } from "@/lib/finance/queries";
import { KIND_LABEL, entryNumber, formatTaka, type EntryKind } from "@/lib/finance/types";
import { fmtDate } from "@/lib/finance/period";

type SP = { q?: string; kind?: string; account?: string; status?: string; from?: string; to?: string; sort?: string; page?: string };

export default async function TransactionsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const p = await searchParams;
  const date = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);
  const filters: EntryListFilters = {
    q: p.q,
    kind: p.kind ?? "all",
    accountId: p.account ?? "all",
    status: (["draft", "posted", "reversed"].includes(p.status ?? "") ? p.status : "all") as EntryListFilters["status"],
    from: date(p.from),
    to: date(p.to),
    sort: (["date_desc", "date_asc", "amount_desc", "amount_asc"].includes(p.sort ?? "") ? p.sort : "date_desc") as EntryListFilters["sort"],
    page: Math.max(1, Number(p.page) || 1),
  };
  const [{ rows, total, error }, accounts] = await Promise.all([listEntries(filters), getAccounts()]);
  const hasFilters = Boolean(p.q || (p.kind && p.kind !== "all") || (p.account && p.account !== "all") || (p.status && p.status !== "all") || p.from || p.to);
  const pages = Math.max(1, Math.ceil(total / ENTRY_PAGE_SIZE));
  const pageHref = (n: number) => {
    const q = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]);
    q.set("page", String(n));
    return `/admin/finance/transactions?${q.toString()}`;
  };

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <PageHeader
        title="Transactions"
        description="Every money movement in one ledger. Sales and stock purchases post here automatically from Orders and Inventory."
        actions={
          <LinkButton href="/admin/finance/transactions/new" size="small">
            <Add size={18} color="currentColor" />
            Record transaction
          </LinkButton>
        }
      />

      <form method="get" className="flex flex-wrap items-end gap-[var(--spacing-md)]">
        <Input
          name="q"
          defaultValue={p.q}
          placeholder="Search title, reference, TXN no."
          leadingIcon={<SearchNormal1 size={18} color="currentColor" />}
          containerClassName="w-full max-w-[280px]"
          aria-label="Search transactions"
        />
        <Select
          name="kind"
          aria-label="Type"
          defaultValue={filters.kind}
          containerClassName="w-[200px]"
          options={[{ value: "all", label: "All types" }, ...Object.entries(KIND_LABEL).map(([value, label]) => ({ value, label }))]}
        />
        <Select
          name="account"
          aria-label="Account"
          defaultValue={filters.accountId}
          containerClassName="w-[220px]"
          options={[{ value: "all", label: "All accounts" }, ...accounts.map((a) => ({ value: a.id, label: a.name }))]}
        />
        <Select
          name="status"
          aria-label="Status"
          defaultValue={filters.status}
          containerClassName="w-[160px]"
          options={[
            { value: "all", label: "All statuses" },
            { value: "posted", label: "Posted" },
            { value: "draft", label: "Draft" },
            { value: "reversed", label: "Reversed" },
          ]}
        />
        <FormDateField name="from" defaultValue={filters.from} placeholder="From" containerClassName="w-[170px]" aria-label="From date" />
        <FormDateField name="to" defaultValue={filters.to} placeholder="To" containerClassName="w-[170px]" aria-label="To date" />
        <Select
          name="sort"
          aria-label="Sort"
          defaultValue={filters.sort}
          containerClassName="w-[190px]"
          options={[
            { value: "date_desc", label: "Newest first" },
            { value: "date_asc", label: "Oldest first" },
            { value: "amount_desc", label: "Largest amount" },
            { value: "amount_asc", label: "Smallest amount" },
          ]}
        />
        <button
          type="submit"
          className="h-12 whitespace-nowrap rounded-[var(--radius-full)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-[var(--spacing-xl)] text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-secondary)]"
        >
          Apply
        </button>
        {hasFilters ? (
          <LinkButton href="/admin/finance/transactions" variant="tertiary" size="xsmall">
            Clear filters
          </LinkButton>
        ) : null}
      </form>

      <section className="overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)]">
        <ListBody empty={Boolean(error) || rows.length === 0}>
        {error ? (
          <EmptyState icon={ReceiptText} title="Couldn't load transactions" description={error} />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title={hasFilters ? "No transactions match these filters" : "No transactions yet"}
            description={hasFilters ? "Try a different search or clear the filters." : "Delivered orders and stock receipts appear here automatically. Record expenses and payments yourself."}
            actionLabel={hasFilters ? undefined : "Record transaction"}
            actionHref={hasFilters ? undefined : "/admin/finance/transactions/new"}
          />
        ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-[var(--color-border-default)]">
                  <th className={TH}>Transaction</th>
                  <th className={TH}>Date</th>
                  <th className={TH}>Type</th>
                  <th className={TH}>Accounts</th>
                  <th className={`${TH} text-right`}>Amount</th>
                  <th className={TH}>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={TR}>
                    <td className={TD}>
                      <Link href={`/admin/finance/transactions/${r.id}`} className="font-medium text-[var(--color-text-primary)] hover:text-[var(--color-brand-text)]">
                        {r.title}
                      </Link>
                      <span className="mt-0.5 flex items-center gap-[var(--spacing-xs)] text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
                        {entryNumber(r.entryNo)}
                        {r.counterparty ? ` · ${r.counterparty}` : ""}
                        {r.reference ? ` · ${r.reference}` : ""}
                        {r.hasAttachment ? <DocumentText size={12} color="currentColor" aria-label="Has receipt" /> : null}
                      </span>
                    </td>
                    <td className={`${TD} whitespace-nowrap`}>{fmtDate(r.date)}</td>
                    <td className={TD}>
                      {KIND_LABEL[r.kind as EntryKind]}
                      {r.source ? (
                        <Link href={r.source.href} className="block text-[length:var(--text-xs)] text-[var(--color-brand-text)] hover:underline">
                          {r.source.label}
                        </Link>
                      ) : r.sourceType !== "manual" ? (
                        <span className="block text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">Automatic</span>
                      ) : null}
                    </td>
                    <td className={`${TD} max-w-[240px] truncate`} title={r.accounts.join(", ")}>
                      {r.accounts.join(", ")}
                    </td>
                    <td className={`${TD} text-right tabular-nums text-[var(--color-text-primary)]`}>{formatTaka(r.amount)}</td>
                    <td className={TD}>
                      {r.status === "draft" ? (
                        <Badge tone="neutral">Draft</Badge>
                      ) : r.reversed ? (
                        <Badge tone="warning">Reversed</Badge>
                      ) : r.isReversal ? (
                        <Badge tone="neutral">Reversal</Badge>
                      ) : (
                        <Badge tone="success">Posted</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          )}
        </ListBody>
        <ListPagination page={filters.page!} pages={pages} total={total} size={ENTRY_PAGE_SIZE} noun="transaction" hrefFor={pageHref} />
      </section>
    </div>
  );
}
