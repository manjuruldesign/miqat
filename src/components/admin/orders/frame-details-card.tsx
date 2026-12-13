import { CARD } from "@/components/admin/orders/ui";
import { CopyNamesButton } from "@/components/admin/orders/copy-names-button";
import type { FrameDetails } from "@/lib/orders/frame-details";

/** Print details for a custom frame order: the design and every name to put on a frame. */
export function FrameDetailsCard({ details }: { details: FrameDetails }) {
  const rows: [string, string | null][] = [
    ["Design", details.designName ? `${details.designName} (${details.designSlug})` : details.designSlug],
    ["Institution", details.institution],
    ["Year or batch", details.year],
  ];
  return (
    <section className={CARD} aria-label="Frame details">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[length:var(--text-lg)] font-medium">Frame details</h2>
        <CopyNamesButton names={details.names} />
      </div>
      <dl className="flex flex-col gap-1 text-[length:var(--text-sm)]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2">
            <dt className="text-[var(--color-text-tertiary)]">{k}</dt>
            <dd className="text-right">{v || "Not given"}</dd>
          </div>
        ))}
      </dl>
      {details.instructions && (
        <div className="flex flex-col gap-1 text-[length:var(--text-sm)]">
          <span className="text-[var(--color-text-tertiary)]">Instructions</span>
          <p className="whitespace-pre-wrap">{details.instructions}</p>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <span className="text-[length:var(--text-sm)] text-[var(--color-text-tertiary)]">
          {details.names.length} {details.names.length === 1 ? "name" : "names"}, one frame each
        </span>
        <ol className="grid list-decimal gap-x-8 gap-y-1 pl-6 text-[length:var(--text-sm)] sm:grid-cols-2">
          {details.names.map((n, i) => (
            <li key={`${i}-${n}`}>{n}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
