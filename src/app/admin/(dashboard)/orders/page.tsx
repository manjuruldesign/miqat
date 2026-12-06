import Link from "next/link";
import { Add, ReceiptText, SearchNormal1 } from "@/lib/iconsax";
import { listOrders } from "@/lib/orders/queries";
import { CHANNEL_LABEL, ORDER_STATUS, PAYMENT_STATUS, type OrderChannel, type OrderStatus, type PaymentStatus } from "@/lib/orders/types";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/admin/empty-state";
import { OrdersTable } from "@/components/admin/orders/orders-table";
import { cn } from "@/lib/cn";

const PAGE_SIZE = 25;
const TABS: (OrderStatus | "all")[] = ["all", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];
type Sp = { tab?: string; q?: string; payment?: string; channel?: string; from?: string; to?: string; sort?: string; page?: string };

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<Sp> }) {
  const sp = await searchParams;
  const tab = (TABS.includes(sp.tab as OrderStatus) ? sp.tab : "all") as OrderStatus | "all";
  const payment = (sp.payment && sp.payment in PAYMENT_STATUS ? sp.payment : "all") as PaymentStatus | "all";
  const channel = (sp.channel && sp.channel in CHANNEL_LABEL ? sp.channel : "all") as OrderChannel | "all";
  const sort = (["newest", "oldest", "total_high", "total_low"].includes(sp.sort ?? "") ? sp.sort : "newest") as "newest";
  const from = sp.from && /^\d{4}-\d{2}-\d{2}$/.test(sp.from) ? sp.from : "";
  const to = sp.to && /^\d{4}-\d{2}-\d{2}$/.test(sp.to) ? sp.to : "";

  const { rows, counts, error } = await listOrders({
    tab,
    payment,
    channel,
    sort,
    search: sp.q,
    from: from ? `${from}T00:00:00+06:00` : undefined,
    to: to ? `${to}T23:59:59+06:00` : undefined,
  });
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const filtered = Boolean(sp.q || from || to || payment !== "all" || channel !== "all");

  const href = (patch: Partial<Sp>) => {
    const p = new URLSearchParams();
    const merged = { ...sp, ...patch } as Record<string, string | undefined>;
    for (const [k, v] of Object.entries(merged)) if (v && v !== "all" && !(k === "page" && v === "1") && !(k === "sort" && v === "newest")) p.set(k, v);
    const s = p.toString();
    return `/admin/orders${s ? `?${s}` : ""}`;
  };
  const exportHref = `/admin/orders/export?${new URLSearchParams(Object.entries({ tab, payment, channel, q: sp.q ?? "", from, to }).filter(([, v]) => v && v !== "all") as [string, string][])}`;
  const field = "h-10 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-4 text-[length:var(--text-sm)] outline-none focus:border-[var(--color-brand-500)]";

  return (
    <div className="flex flex-col gap-[var(--spacing-xl)]">
      <div className="flex flex-wrap items-start justify-between gap-[var(--spacing-lg)]">
        <div>
          <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)]">Orders</h1>
          <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
            {counts.all ?? 0} order{counts.all === 1 ? "" : "s"}{filtered ? " match" : ""} · {counts.pending ?? 0} waiting for confirmation
          </p>
        </div>
        <div className="flex gap-[var(--spacing-md)]">
          <a href={exportHref} download className={buttonVariants({ variant: "secondary" })}>Export</a>
          <Link href="/admin/orders/new" className={buttonVariants({})}>
            <Add size={18} color="currentColor" /> Create order
          </Link>
        </div>
      </div>

      <nav aria-label="Order status" className="flex gap-1 overflow-x-auto rounded-[var(--radius-3xl)] bg-[var(--color-bg-primary)] px-[var(--spacing-xl)]">
        {TABS.map((t) => (
          <Link
            key={t}
            href={href({ tab: t, page: "1" })}
            aria-current={tab === t ? "page" : undefined}
            className={cn(
              "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-[var(--spacing-lg)] py-[var(--spacing-lg)] text-[length:var(--text-sm)] font-medium",
              tab === t ? "border-[var(--color-brand-bg)] text-[var(--color-brand-text)]" : "border-transparent hover:text-[var(--color-brand-text)]"
            )}
          >
            {t === "all" ? "All" : ORDER_STATUS[t].label}
            {(counts[t] ?? 0) > 0 && <span className="rounded-full bg-[var(--color-neutral-100)] px-1.5 text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">{counts[t]}</span>}
          </Link>
        ))}
      </nav>

      <section className="flex flex-col rounded-[var(--radius-3xl)] bg-[var(--color-bg-primary)]">
        <form method="get" className="flex flex-wrap items-end gap-[var(--spacing-md)] p-[var(--spacing-xl)]">
          {tab !== "all" && <input type="hidden" name="tab" value={tab} />}
          <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-full border border-[var(--color-border-default)] px-4">
            <SearchNormal1 size={16} color="currentColor" className="text-[var(--color-text-tertiary)]" />
            <input name="q" defaultValue={sp.q ?? ""} placeholder="Order ID, customer or phone" aria-label="Search orders" className="w-full bg-transparent text-[length:var(--text-sm)] outline-none" />
          </label>
          <label className="flex flex-col gap-1 text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">From<input type="date" name="from" defaultValue={from} className={field} /></label>
          <label className="flex flex-col gap-1 text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">To<input type="date" name="to" defaultValue={to} className={field} /></label>
          <select name="payment" defaultValue={payment} aria-label="Payment" className={field}>
            <option value="all">Payment: All</option>
            {(Object.keys(PAYMENT_STATUS) as PaymentStatus[]).map((p) => <option key={p} value={p}>{PAYMENT_STATUS[p].label}</option>)}
          </select>
          <select name="channel" defaultValue={channel} aria-label="Channel" className={field}>
            <option value="all">Channel: All</option>
            {(Object.keys(CHANNEL_LABEL) as OrderChannel[]).map((c) => <option key={c} value={c}>{CHANNEL_LABEL[c]}</option>)}
          </select>
          <select name="sort" defaultValue={sort} aria-label="Sort" className={field}>
            <option value="newest">Sort: Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="total_high">Total: high to low</option>
            <option value="total_low">Total: low to high</option>
          </select>
          <button type="submit" className={cn(field, "font-medium hover:bg-[var(--color-bg-secondary)]")}>Apply</button>
          {filtered && <Link href={tab === "all" ? "/admin/orders" : `/admin/orders?tab=${tab}`} className="pb-2.5 text-[length:var(--text-sm)] font-medium text-[var(--color-brand-text)]">Clear</Link>}
        </form>

        {error ? (
          <EmptyState icon={ReceiptText} title="Couldn't load orders" description={error} />
        ) : shown.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title={filtered || tab !== "all" ? "No orders match" : "No orders yet"}
            description={filtered || tab !== "all" ? "Try another search, date or tab." : "Website orders appear here. Take phone or social orders with Create order."}
            actionLabel={filtered || tab !== "all" ? undefined : "Create order"}
            actionHref={filtered || tab !== "all" ? undefined : "/admin/orders/new"}
          />
        ) : (
          <>
            <OrdersTable rows={shown} />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-default)] px-[var(--spacing-xl)] py-3">
              <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, rows.length)} of {rows.length}
              </p>
              {pages > 1 && (
                <div className="flex items-center gap-2">
                  <Link href={href({ page: String(page - 1) })} aria-disabled={page === 1} className={cn(buttonVariants({ variant: "secondary", size: "xsmall" }), page === 1 && "pointer-events-none opacity-40")}>Previous</Link>
                  <span className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">{page} / {pages}</span>
                  <Link href={href({ page: String(page + 1) })} aria-disabled={page === pages} className={cn(buttonVariants({ size: "xsmall" }), page === pages && "pointer-events-none opacity-40")}>Next</Link>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
