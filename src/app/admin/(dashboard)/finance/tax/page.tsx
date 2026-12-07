import Link from "next/link";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { CardTitle, FCARD, TextLink } from "@/components/admin/finance/ui";
import { complianceDue, documentChecklist, getIncomeTaxSummary, getTaxProfile, listVatReturns } from "@/lib/finance/tax-queries";
import { getAccountBalances } from "@/lib/finance/queries";
import { DOC_TYPE_LABEL, STRUCTURE_LABEL, VAT_STATUS_LABEL, taxYearLabel } from "@/lib/finance/tax";
import { formatTaka } from "@/lib/finance/types";
import { dhakaToday, fmtDate } from "@/lib/finance/period";

export default async function TaxOverviewPage() {
  const today = dhakaToday();
  const [profile, income, due, balances, returns] = await Promise.all([
    getTaxProfile(),
    getIncomeTaxSummary(),
    complianceDue(),
    getAccountBalances(today),
    listVatReturns(),
  ]);
  const checklist = await documentChecklist(income.taxYear);
  const vatPayable = balances.find((a) => a.code === "2200")?.balance ?? 0;
  const taxPayable = balances.find((a) => a.code === "2100")?.balance ?? 0;
  const missingProfile = [
    !profile.businessName && "business name",
    !profile.tin && "e-TIN",
    !profile.tradeLicenseNo && "trade license number",
    profile.vatStatus === "vat_registered" && !profile.bin && "BIN",
  ].filter(Boolean) as string[];
  const done = checklist.filter((c) => c.present).length;

  return (
    <div className="flex flex-col gap-[var(--spacing-lg)]">
      {missingProfile.length ? (
        <section className={cn(FCARD, "flex-row flex-wrap items-center justify-between")}>
          <p className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">Your tax profile is missing the {missingProfile.join(", ")}.</p>
          <TextLink href="/admin/finance/tax/profile">Complete tax profile</TextLink>
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-[var(--spacing-lg)] xl:grid-cols-3">
        <section className={cn(FCARD, "xl:col-span-2")}>
          <CardTitle action={<TextLink href="/admin/finance/tax/income">Details</TextLink>}>Income tax · {taxYearLabel(income.taxYear)}</CardTitle>
          <p className="-mt-[var(--spacing-md)] text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
            Year to date, {fmtDate(income.from)} – {fmtDate(income.asOf)}. Business profit only; your other personal income isn&apos;t included.
          </p>
          {income.rule ? (
            <dl className="grid grid-cols-2 gap-[var(--spacing-lg)] md:grid-cols-4">
              {[
                ["Taxable income (est.)", formatTaka(income.taxableIncome)],
                ["Estimated tax", formatTaka(income.estimatedTax ?? 0)],
                ["Paid and deducted", formatTaka(income.credits)],
                [income.remaining !== null && income.remaining < 0 ? "Paid above estimate" : "Estimated still to pay", formatTaka(Math.abs(income.remaining ?? 0))],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">{k}</dt>
                  <dd className="text-[length:var(--text-lg)] font-medium tabular-nums text-[var(--color-text-primary)]">{v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
              No income tax rule covers this year, so there&apos;s no estimate.{" "}
              <Link href="/admin/finance/tax/rules" className="font-medium text-[var(--color-brand-text)] hover:underline">
                Add the rates from your accountant
              </Link>
              .
            </p>
          )}
          <div className="flex flex-wrap gap-[var(--spacing-md)]">
            {income.confirmedTax !== null ? <Badge tone="success">Confirmed: {formatTaka(income.confirmedTax)}</Badge> : <Badge tone="neutral">Estimate, not confirmed</Badge>}
            {income.rule && !income.rule.reviewed_by_accountant ? <Badge tone="warning">Rule not reviewed by an accountant</Badge> : null}
            {taxPayable > 0 ? <Badge tone="warning">Income tax payable {formatTaka(taxPayable)}</Badge> : null}
          </div>
        </section>

        <section className={FCARD}>
          <CardTitle action={<TextLink href="/admin/finance/tax/profile">Edit</TextLink>}>Business</CardTitle>
          <dl className="flex flex-col gap-[var(--spacing-md)] text-[length:var(--text-sm)]">
            {[
              ["Structure", STRUCTURE_LABEL[profile.structure]],
              ["e-TIN", profile.tin || "—"],
              ["Trade license", profile.tradeLicenseNo || "—"],
              ["VAT", VAT_STATUS_LABEL[profile.vatStatus]],
              ["BIN", profile.bin || "—"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-[var(--spacing-md)]">
                <dt className="text-[var(--color-text-secondary)]">{k}</dt>
                <dd className="text-right text-[var(--color-text-primary)]">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-[var(--spacing-lg)] xl:grid-cols-3">
        <section className={FCARD}>
          <CardTitle action={<TextLink href="/admin/finance/tax/calendar">Calendar</TextLink>}>Coming up</CardTitle>
          {due.length === 0 ? (
            <p className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">Nothing due soon. Add trade license, return and payment dates to the calendar to get reminders.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-[var(--color-border-subtle)]">
              {due.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-[var(--spacing-md)] py-[var(--spacing-md)] text-[length:var(--text-sm)]">
                  <span className="text-[var(--color-text-primary)]">{d.title}</span>
                  <Badge tone={d.overdue ? "error" : d.daysLeft <= 7 ? "warning" : "neutral"}>
                    {d.overdue ? `${-d.daysLeft} days overdue` : d.daysLeft === 0 ? "Due today" : `${fmtDate(d.due_date, { day: "numeric", month: "short" })} · ${d.daysLeft} days`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={FCARD}>
          <CardTitle action={<TextLink href="/admin/finance/tax/vat">VAT</TextLink>}>VAT</CardTitle>
          {profile.vatStatus !== "vat_registered" ? (
            <p className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
              {VAT_STATUS_LABEL[profile.vatStatus]}. VAT returns are off. VAT you pay on purchases is recorded as a cost.
            </p>
          ) : (
            <dl className="flex flex-col gap-[var(--spacing-md)] text-[length:var(--text-sm)]">
              <div className="flex justify-between">
                <dt className="text-[var(--color-text-secondary)]">VAT payable (ledger)</dt>
                <dd className="tabular-nums text-[var(--color-text-primary)]">{formatTaka(vatPayable)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--color-text-secondary)]">Latest return</dt>
                <dd className="text-[var(--color-text-primary)]">{returns[0] ? `${fmtDate(returns[0].period_month, { month: "short", year: "numeric" })} · ${returns[0].status}` : "None yet"}</dd>
              </div>
            </dl>
          )}
        </section>

        <section className={FCARD}>
          <CardTitle action={<TextLink href="/admin/finance/tax/documents">Documents</TextLink>}>
            Document checklist · {done}/{checklist.length}
          </CardTitle>
          <ul className="flex flex-col gap-[var(--spacing-xs)] text-[length:var(--text-sm)]">
            {checklist.map((c) => (
              <li key={c.type} className="flex items-center justify-between">
                <span className={c.present ? "text-[var(--color-text-primary)]" : "text-[var(--color-text-secondary)]"}>{DOC_TYPE_LABEL[c.type]}</span>
                <Badge tone={c.present ? "success" : "neutral"}>{c.present ? "On file" : "Missing"}</Badge>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
