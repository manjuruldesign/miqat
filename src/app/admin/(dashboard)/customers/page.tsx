import Link from "next/link";
import { Calendar, Chart, Crown1, Profile2User, Refresh2, User, Wallet } from "@/lib/iconsax";
import { loadCustomerBook, recentCustomerActivity, requestNow } from "@/lib/customers/queries";
import { SEGMENT_LABEL, SOURCE_LABEL, type CustomerSource, type Segment } from "@/lib/customers/types";
import { LinkButton, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/admin/empty-state";
import { CustomersHeader, SectionCard, StatCard, bdt, dateTime, smallBtn } from "@/components/admin/customers/ui";
import { cn } from "@/lib/cn";

const DAY = 86_400_000;

const DOT: Record<string, string> = {
  created: "bg-[var(--color-brand-500)]",
  order: "bg-[var(--color-success-500)]",
  order_cancelled: "bg-[var(--color-error-500)]",
  merged: "bg-[var(--color-warning-500)]",
};

export default async function CustomersOverviewPage() {
  const [{ rows, duplicatePairs, error }, activity] = await Promise.all([loadCustomerBook(), recentCustomerActivity(6)]);

  const active = rows.filter((r) => r.status === "active");
  const archived = rows.filter((r) => r.status === "archived").length;
  const counts = { customers: active.length, duplicates: duplicatePairs.length, archived };
  const header = (
    <CustomersHeader
      title="Customers"
      subtitle={`${active.length} customer${active.length === 1 ? "" : "s"} · website, Facebook, Instagram and WhatsApp orders`}
      active="overview"
      counts={counts}
      actions={
        <>
          <a href="/admin/customers/export" download className={buttonVariants({ variant: "secondary" })}>
            Export CSV
          </a>
          <LinkButton href="/admin/customers/new" size="medium">
            Add customer
          </LinkButton>
        </>
      }
    />
  );

  if (error) {
    return (
      <div className="flex flex-col gap-[var(--spacing-xl)]">
        {header}
        <EmptyState icon={Profile2User} title="Couldn't load customers" description={error} />
      </div>
    );
  }
  if (active.length === 0) {
    return (
      <div className="flex flex-col gap-[var(--spacing-xl)]">
        {header}
        <EmptyState
          icon={Profile2User}
          title="No customers yet"
          description="Website customers appear automatically after checkout. Add phone, social or walk-in customers yourself."
          actionLabel="Add customer"
          actionHref="/admin/customers/new"
        />
      </div>
    );
  }

  const now = requestNow();
  const buyers = active.filter((r) => r.completedOrders > 0);
  const revenue = buyers.reduce((s, r) => s + r.netSpent, 0);
  const thisMonth = active.filter((r) => now - new Date(r.createdAt).getTime() <= 30 * DAY).length;
  const newCount = active.filter((r) => r.firstOrderAt && now - new Date(r.firstOrderAt).getTime() <= 30 * DAY).length;
  const activeRecent = active.filter((r) => r.lastOrderAt && now - new Date(r.lastOrderAt).getTime() <= 120 * DAY).length;
  const bySeg = (s: Segment) => active.filter((r) => r.segment === s);
  const vip = bySeg("vip");
  const vipRevenue = vip.reduce((s, r) => s + r.netSpent, 0);
  const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

  const sources = Object.entries(
    active.reduce<Record<string, number>>((m, r) => ({ ...m, [r.source]: (m[r.source] ?? 0) + 1 }), {})
  ).sort((a, b) => b[1] - a[1]);
  const top = [...buyers].sort((a, b) => b.netSpent - a.netSpent).slice(0, 4);

  return (
    <div className="flex flex-col gap-[var(--spacing-xl)]">
      {header}

      <div className="grid grid-cols-2 gap-[var(--spacing-md)] lg:grid-cols-4">
        <StatCard icon={Profile2User} label="Total customers" value={active.length} caption={`+${thisMonth} this month`} />
        <StatCard icon={User} label="New · 30 days" value={newCount} caption="First order in the last 30 days" />
        <StatCard
          icon={Refresh2}
          label="Returning"
          value={bySeg("returning").length}
          caption={`${pct(bySeg("returning").length, buyers.length)}% of customers who bought`}
        />
        <StatCard icon={Calendar} label="Active · 120 days" value={activeRecent} caption="Ordered in the last 120 days" />
        <StatCard icon={Wallet} label="Customer revenue (net)" value={bdt(revenue)} caption="Delivered, after refunds" />
        <StatCard icon={Chart} label="Avg. lifetime value" value={bdt(buyers.length ? revenue / buyers.length : 0)} caption="Per customer who bought" />
        <StatCard icon={Crown1} label="VIP" value={vip.length} caption={`${pct(vipRevenue, revenue)}% of revenue`} />
        <StatCard
          label="Possible duplicates"
          value={duplicatePairs.length}
          dot={duplicatePairs.length > 0}
          href={duplicatePairs.length ? "/admin/customers/duplicates" : undefined}
          hrefLabel="Review"
        />
      </div>

      <div className="grid grid-cols-1 gap-[var(--spacing-md)] lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-[var(--spacing-md)]">
          <SectionCard
            title="Recent customer activity"
            subtitle="New customers, orders and profile changes"
          >
            {activity.length === 0 ? (
              <p className="text-[length:var(--text-sm)] text-[var(--color-text-tertiary)]">Nothing yet.</p>
            ) : (
              <ol className="flex flex-col">
                {activity.map((a, i) => (
                  <li key={a.id} className="relative flex gap-3 pb-5 last:pb-0">
                    {i < activity.length - 1 && (
                      <span className="absolute left-[3.5px] top-3 h-full w-px bg-[var(--color-border-default)]" aria-hidden />
                    )}
                    <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", DOT[a.kind] ?? "bg-[var(--color-neutral-300)]")} />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      {a.customerId ? (
                        <Link
                          href={`/admin/customers/${a.customerId}`}
                          className="text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)] hover:text-[var(--color-brand-text)]"
                        >
                          {a.title}
                        </Link>
                      ) : (
                        <span className="text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)]">{a.title}</span>
                      )}
                      <span className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
                        {a.meta} · {dateTime(a.at)}
                      </span>
                      {a.detail && <span className="text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">{a.detail}</span>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </SectionCard>

          <SectionCard
            title="Top customers"
            subtitle="By net spent, all time"
            action={
              <Link href="/admin/customers/list?sort=spent" className={smallBtn}>
                View all
              </Link>
            }
          >
            {top.length === 0 ? (
              <p className="text-[length:var(--text-sm)] text-[var(--color-text-tertiary)]">
                No completed orders yet. Customers appear here once an order is delivered.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-[var(--color-border-default)]">
                {top.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <Link
                        href={`/admin/customers/${r.id}`}
                        className="text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)] hover:text-[var(--color-brand-text)]"
                      >
                        {r.name}
                      </Link>
                      <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
                        {[SEGMENT_LABEL[r.segment], `${r.orderCount} order${r.orderCount === 1 ? "" : "s"}`, r.district]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <span className="text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)]">{bdt(r.netSpent)}</span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        <div className="flex flex-col gap-[var(--spacing-md)]">
          <SectionCard
            title="Segments"
            subtitle="Recalculated whenever this page loads"
            action={
              <Link href="/admin/customers/segments" className={smallBtn}>
                Edit rules
              </Link>
            }
          >
            <dl className="flex flex-col gap-3">
              {(["vip", "returning", "new", "inactive", "one_order", "no_orders"] as Segment[]).map((s) => {
                const list = bySeg(s);
                if (s === "one_order" && list.length === 0) return null;
                return (
                  <div key={s} className="flex flex-col">
                    <dt className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{SEGMENT_LABEL[s]}</dt>
                    <dd className="text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)]">
                      <Link href={`/admin/customers/list?segment=${s}`} className="hover:text-[var(--color-brand-text)]">
                        {list.length} customer{list.length === 1 ? "" : "s"}
                        {s !== "no_orders" && ` · ${bdt(list.reduce((t, r) => t + r.netSpent, 0))}`}
                      </Link>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </SectionCard>

          <SectionCard title="Where customers come from" subtitle="How they first reached MIQAT">
            <ul className="flex flex-col gap-3">
              {sources.map(([src, n]) => (
                <li key={src} className="flex items-center justify-between text-[length:var(--text-sm)]">
                  <span className="text-[var(--color-text-secondary)]">{SOURCE_LABEL[src as CustomerSource] ?? src}</span>
                  <span className="font-medium text-[var(--color-text-primary)]">
                    {n} · {pct(n, active.length)}%
                  </span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
