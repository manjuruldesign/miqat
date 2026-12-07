import Link from "next/link";
import { Clock, SearchNormal1 } from "@/lib/iconsax";
import { listAdminActivity } from "@/lib/settings/admin";
import { PageTitle } from "@/components/admin/settings/settings-form";
import { SCARD } from "@/components/admin/settings/settings-styles";
import { EmptyState } from "@/components/admin/empty-state";
import { cn } from "@/lib/cn";

const AREAS = [
  ["all", "All areas"],
  ["business", "Business profile"],
  ["delivery", "Delivery"],
  ["payments", "Payments"],
  ["loyalty", "Points"],
  ["notifications", "Notifications"],
  ["general", "General"],
  ["staff", "Staff"],
  ["security", "Security"],
  ["content", "Content"],
] as const;

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ area?: string; q?: string }> }) {
  const sp = await searchParams;
  const area = sp.area ?? "all";
  const q = sp.q ?? "";
  const { rows, error } = await listAdminActivity({ area, q, limit: 200 });

  return (
    <>
      <PageTitle title="Activity log" subtitle="Who changed what in Settings and Content, and when." />
      <form method="get" className={cn(SCARD, "flex-row flex-wrap items-center")}>
        <label className="flex h-12 min-w-[220px] flex-1 items-center gap-2 rounded-full border border-[var(--color-border-default)] px-4">
          <SearchNormal1 size={18} color="currentColor" className="text-[var(--color-text-tertiary)]" />
          <input name="q" defaultValue={q} placeholder="Search changes" aria-label="Search changes" className="w-full bg-transparent text-[length:var(--text-sm)] outline-none" />
        </label>
        <select name="area" defaultValue={area} aria-label="Area" className="h-12 rounded-full border border-[var(--color-border-default)] bg-transparent px-5 text-[length:var(--text-sm)]">
          {AREAS.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <button type="submit" className="h-12 whitespace-nowrap rounded-full border border-[var(--color-border-default)] px-5 text-[length:var(--text-sm)] font-medium hover:bg-[var(--color-bg-secondary)]">Apply</button>
        {(q || area !== "all") && <Link href="/admin/settings/activity" className="text-[length:var(--text-sm)] font-medium text-[var(--color-brand-text)]">Clear</Link>}
      </form>
      {error ? (
        <EmptyState icon={Clock} title="Couldn't load the log" description={error} />
      ) : rows.length === 0 ? (
        <EmptyState icon={Clock} title={q || area !== "all" ? "No changes match" : "Nothing logged yet"} description={q || area !== "all" ? "Try another search or area." : "Changes to Settings and Content appear here."} />
      ) : (
        <section className={cn(SCARD, "p-0")}>
          <ul className="flex flex-col">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-start justify-between gap-2 border-t border-[var(--color-border-default)] px-[var(--spacing-xl)] py-3 first:border-t-0">
                <div>
                  <p className="text-[length:var(--text-sm)] font-medium">
                    {r.action}
                    {r.sensitive && <span className="ml-2 rounded-full bg-[var(--color-warning-100)] px-2 py-0.5 text-[length:var(--text-xs)] text-[var(--color-warning-800)]">Sensitive</span>}
                  </p>
                  <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{r.actor} · {AREAS.find(([v]) => v === r.area)?.[1] ?? r.area}</p>
                  {r.detail && <p className="text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">{r.detail}</p>}
                </div>
                <time className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]" dateTime={r.created_at}>
                  {new Date(r.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                </time>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
