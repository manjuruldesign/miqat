import Link from "next/link";
import { Profile2User, SearchNormal1 } from "@/lib/iconsax";
import { loadCustomerBook, requestNow, type CustomerRow } from "@/lib/customers/queries";
import { SEGMENT_LABEL, SOURCE_LABEL, phoneKey, type CustomerSource, type Segment } from "@/lib/customers/types";
import { LinkButton, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/admin/empty-state";
import { CARD, CustomersHeader, Initials, SegmentBadge, bdt, shortDate } from "@/components/admin/customers/ui";
import { cn } from "@/lib/cn";

const PAGE_SIZE = 20;

type Sort = "last_order" | "spent" | "orders" | "newest" | "name";
const SORTS: { value: Sort; label: string }[] = [
  { value: "last_order", label: "Last order" },
  { value: "spent", label: "Net spent" },
  { value: "orders", label: "Orders" },
  { value: "newest", label: "Newest customers" },
  { value: "name", label: "Name A–Z" },
];

function matches(r: CustomerRow, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  const key = phoneKey(needle);
  return (
    r.name.toLowerCase().includes(needle) ||
    (r.email ?? "").toLowerCase().includes(needle) ||
    r.code.toLowerCase().includes(needle) ||
    (key !== null && phoneKey(r.phone) === key) ||
    (needle.replace(/\D/g, "").length >= 4 && (r.phone ?? "").replace(/\D/g, "").includes(needle.replace(/\D/g, "")))
  );
}

function sortRows(rows: CustomerRow[], sort: Sort) {
  const by = {
    last_order: (a: CustomerRow, b: CustomerRow) => (b.lastOrderAt ?? "").localeCompare(a.lastOrderAt ?? ""),
    spent: (a: CustomerRow, b: CustomerRow) => b.netSpent - a.netSpent,
    orders: (a: CustomerRow, b: CustomerRow) => b.orderCount - a.orderCount,
    newest: (a: CustomerRow, b: CustomerRow) => b.createdAt.localeCompare(a.createdAt),
    name: (a: CustomerRow, b: CustomerRow) => a.name.localeCompare(b.name),
  }[sort];
  return [...rows].sort(by);
}

export default async function CustomersListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; segment?: string; source?: string; sort?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const segment = (sp.segment ?? "all") as Segment | "all";
  const source = (sp.source ?? "all") as CustomerSource | "all";
  const sort = (SORTS.some((s) => s.value === sp.sort) ? sp.sort : "last_order") as Sort;

  const { rows, duplicatePairs, error } = await loadCustomerBook();
  const now = requestNow();
  const active = rows.filter((r) => r.status === "active");
  const counts = {
    customers: active.length,
    duplicates: duplicatePairs.length,
    archived: rows.filter((r) => r.status === "archived").length,
  };

  const filtered = sortRows(
    active.filter(
      (r) => matches(r, q) && (segment === "all" || r.segment === segment) && (source === "all" || r.source === source)
    ),
    sort
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hasFilters = Boolean(q) || segment !== "all" || source !== "all";
  const activeRecent = active.filter((r) => r.lastOrderAt && now - new Date(r.lastOrderAt).getTime() <= 120 * 86_400_000).length;

  const href = (patch: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const merged = { q, segment, source, sort, page: String(page), ...patch };
    for (const [k, v] of Object.entries(merged))
      if (v !== undefined && v !== "" && v !== "all" && !(k === "sort" && v === "last_order") && !(k === "page" && v === "1"))
        p.set(k, String(v));
    const s = p.toString();
    return `/admin/customers/list${s ? `?${s}` : ""}`;
  };

  const selectCls =
    "h-10 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] px-4 text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)] outline-none focus:border-[var(--color-brand-500)]";

  return (
    <div className="flex flex-col gap-[var(--spacing-xl)]">
      <CustomersHeader
        title="Customers"
        subtitle={`${active.length} customers · ${activeRecent} active in the last 120 days`}
        active="list"
        counts={counts}
        actions={
          <>
            <a href={`/admin/customers/export${q || segment !== "all" || source !== "all" ? `?${new URLSearchParams({ q, segment, source })}` : ""}`} download className={buttonVariants({ variant: "secondary" })}>
            Export CSV
          </a>
            <LinkButton href="/admin/customers/new">Add customer</LinkButton>
          </>
        }
      />

      <div className={cn(CARD, "flex flex-col")}>
        <form method="get" className="flex flex-wrap items-center gap-[var(--spacing-md)] p-[var(--spacing-xl)]">
          <label className="flex h-14 min-w-[240px] flex-1 items-center gap-2 rounded-full border border-[var(--color-border-default)] px-4 focus-within:border-[var(--color-brand-500)]">
            <SearchNormal1 size={18} color="currentColor" className="text-[var(--color-text-tertiary)]" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search name, phone (01…), email or CUS number"
              className="w-full bg-transparent text-[length:var(--text-sm)] outline-none placeholder:text-[var(--color-text-tertiary)]"
              aria-label="Search customers"
            />
          </label>
          <select name="segment" defaultValue={segment} className={selectCls} aria-label="Segment">
            <option value="all">Segment: All</option>
            {(Object.keys(SEGMENT_LABEL) as Segment[]).map((s) => (
              <option key={s} value={s}>
                {SEGMENT_LABEL[s]}
              </option>
            ))}
          </select>
          <select name="source" defaultValue={source} className={selectCls} aria-label="Channel">
            <option value="all">Channel: All</option>
            {(Object.keys(SOURCE_LABEL) as CustomerSource[]).map((s) => (
              <option key={s} value={s}>
                {SOURCE_LABEL[s]}
              </option>
            ))}
          </select>
          <select name="sort" defaultValue={sort} className={selectCls} aria-label="Sort">
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                Sort: {s.label}
              </option>
            ))}
          </select>
          <button type="submit" className={cn(selectCls, "hover:bg-[var(--color-bg-secondary)]")}>
            Apply
          </button>
          {hasFilters && (
            <Link href="/admin/customers/list" className="text-[length:var(--text-sm)] font-medium text-[var(--color-brand-text)] hover:underline">
              Clear
            </Link>
          )}
        </form>

        {error ? (
          <EmptyState icon={Profile2User} title="Couldn't load customers" description={error} />
        ) : shown.length === 0 ? (
          <EmptyState
            icon={Profile2User}
            title={hasFilters ? "No customers match" : "No customers yet"}
            description={
              hasFilters
                ? "Try the full phone number, a different spelling, or clear the filters."
                : "Website customers appear after checkout. Add phone or social customers yourself."
            }
            actionLabel={hasFilters ? undefined : "Add customer"}
            actionHref={hasFilters ? undefined : "/admin/customers/new"}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-[var(--color-bg-secondary)] text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">
                  <tr>
                    <th className="px-[var(--spacing-xl)] py-3 font-medium">Customer</th>
                    <th className="px-3 py-3 font-medium">Email</th>
                    <th className="px-3 py-3 text-right font-medium">Orders</th>
                    <th className="px-3 py-3 text-right font-medium">Net spent</th>
                    <th className="px-3 py-3 font-medium">Last order</th>
                    <th className="px-3 py-3 font-medium">Segment</th>
                    <th className="px-[var(--spacing-xl)] py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="text-[length:var(--text-sm)] text-[var(--color-text-primary)]">
                  {shown.map((r) => (
                    <tr key={r.id} className="border-t border-[var(--color-border-default)] hover:bg-[var(--color-bg-secondary)]">
                      <td className="px-[var(--spacing-xl)] py-3">
                        <Link href={`/admin/customers/${r.id}`} className="flex items-center gap-3">
                          <Initials name={r.name} />
                          <span className="flex flex-col">
                            <span className="font-medium hover:text-[var(--color-brand-text)]">{r.name}</span>
                            <span className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
                              {[r.phone ?? "No phone", r.district, r.source !== "website" ? `via ${SOURCE_LABEL[r.source]}` : null]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className="max-w-[220px] truncate px-3 py-3 text-[var(--color-text-secondary)]">{r.email ?? "—"}</td>
                      <td className="px-3 py-3 text-right">{r.orderCount}</td>
                      <td className="px-3 py-3 text-right font-medium">{bdt(r.netSpent)}</td>
                      <td className="px-3 py-3 text-[var(--color-text-secondary)]">{shortDate(r.lastOrderAt)}</td>
                      <td className="px-3 py-3">
                        <SegmentBadge segment={r.segment} />
                      </td>
                      <td className="px-[var(--spacing-xl)] py-3">
                        {r.possibleDuplicate ? (
                          <Link
                            href="/admin/customers/duplicates"
                            className="rounded-full bg-[var(--color-warning-100)] px-2 py-0.5 text-[length:var(--text-xs)] font-medium text-[var(--color-warning-800)]"
                          >
                            Duplicate?
                          </Link>
                        ) : (
                          <span className="rounded-full bg-[var(--color-success-100)] px-2 py-0.5 text-[length:var(--text-xs)] font-medium text-[var(--color-success-900)]">
                            Active
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-default)] px-[var(--spacing-xl)] py-3">
              <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} · Net
                spent = delivered orders minus refunds. Cancelled and returned orders aren&apos;t counted.
              </p>
              {pages > 1 && (
                <div className="flex gap-2">
                  <LinkButton href={href({ page: page - 1 })} variant="secondary" size="xsmall" aria-disabled={page === 1} className={cn(page === 1 && "pointer-events-none opacity-40")}>
                    Previous
                  </LinkButton>
                  <span className="flex items-center px-2 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
                    {page} / {pages}
                  </span>
                  <LinkButton href={href({ page: page + 1 })} size="xsmall" aria-disabled={page === pages} className={cn(page === pages && "pointer-events-none opacity-40")}>
                    Next
                  </LinkButton>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
