import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { VatReturnDialog } from "@/components/admin/finance/tax-forms";
import { CardTitle, FCARD, TableShell, TD, TH, TR, TextLink } from "@/components/admin/finance/ui";
import { getTaxProfile, listVatReturns, listVatRules, suggestOutputVat } from "@/lib/finance/tax-queries";
import { getAccountBalances } from "@/lib/finance/queries";
import { VAT_STATUS_LABEL } from "@/lib/finance/tax";
import { formatTaka } from "@/lib/finance/types";
import { dhakaToday, fmtDate } from "@/lib/finance/period";

export default async function VatPage() {
  const today = dhakaToday();
  const [profile, returns, rules, balances] = await Promise.all([getTaxProfile(), listVatReturns(), listVatRules(), getAccountBalances(today)]);

  if (profile.vatStatus !== "vat_registered") {
    return (
      <section className={FCARD}>
        <CardTitle>VAT returns are off</CardTitle>
        <p className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
          Your tax profile says the business is “{VAT_STATUS_LABEL[profile.vatStatus]}”. Prices are treated as your revenue and any VAT you pay on purchases is a cost
          (record it as a tax payment “VAT paid (not recoverable)”). If you register for VAT, update the profile and add a VAT rule; then monthly returns post VAT payable to the
          ledger and take output VAT out of revenue.
        </p>
        <TextLink href="/admin/finance/tax/profile">Update tax profile</TextLink>
      </section>
    );
  }

  // Suggest the most recent month without a return.
  const lastMonth = (() => {
    const d = new Date(`${today.slice(0, 7)}-01T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - 1);
    return d.toISOString().slice(0, 7);
  })();
  const nextMonth = returns.some((r) => r.period_month.startsWith(lastMonth)) ? today.slice(0, 7) : lastMonth;
  const suggestion = await suggestOutputVat(`${nextMonth}-01`);
  const vatPayable = balances.find((a) => a.code === "2200")?.balance ?? 0;
  const totals = returns.reduce(
    (s, r) => ({ out: s.out + (r.status === "draft" ? 0 : r.output_vat), inp: s.inp + (r.status === "draft" ? 0 : r.input_vat), pay: s.pay + (r.status === "draft" ? 0 : r.payable) }),
    { out: 0, inp: 0, pay: 0 }
  );

  return (
    <div className="flex flex-col gap-[var(--spacing-lg)]">
      {rules.length === 0 ? (
        <section className={FCARD}>
          <p className="text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
            No VAT rule yet, so there&apos;s no output VAT suggestion. <Link href="/admin/finance/tax/rules" className="font-medium text-[var(--color-brand-text)] hover:underline">Add your VAT rate</Link>.
          </p>
        </section>
      ) : null}

      <div className="grid grid-cols-2 gap-[var(--spacing-md)] md:grid-cols-4">
        {[
          ["Output VAT (filed)", totals.out],
          ["Input VAT (filed)", totals.inp],
          ["VAT on filed returns", totals.pay],
          ["VAT payable now (ledger)", vatPayable],
        ].map(([k, v]) => (
          <div key={k as string} className="flex flex-col gap-[var(--spacing-xxs)] rounded-[var(--radius-2xl)] bg-[var(--color-bg-primary)] p-[var(--spacing-lg)]">
            <span className="text-[length:var(--text-xs)] font-medium text-[var(--color-text-secondary)]">{k}</span>
            <span className="text-[length:var(--text-lg)] font-medium tabular-nums text-[var(--color-text-primary)]">{formatTaka(v as number)}</span>
          </div>
        ))}
      </div>

      <section className="flex flex-col gap-[var(--spacing-md)]">
        <CardTitle
          action={
            <div className="flex gap-[var(--spacing-md)]">
              <LinkButton href={`/admin/finance/transactions/new?kind=tax_payment&back=${encodeURIComponent("/admin/finance/tax/vat")}`} size="small" variant="secondary">
                Record VAT payment
              </LinkButton>
              <VatReturnDialog
                label="New return"
                initial={{ month: nextMonth, outputVat: "", inputVat: "", adjustments: "", status: "draft", filedOn: "", reference: "", notes: "", suggestion }}
              />
            </div>
          }
        >
          VAT returns
        </CardTitle>
        {returns.length === 0 ? (
          <p className={`${FCARD} text-[length:var(--text-sm)] text-[var(--color-text-secondary)]`}>No returns recorded yet.</p>
        ) : (
          <TableShell>
            <thead>
              <tr className="border-b border-[var(--color-border-default)]">
                <th className={TH}>Month</th>
                <th className={`${TH} text-right`}>Output VAT</th>
                <th className={`${TH} text-right`}>Input VAT</th>
                <th className={`${TH} text-right`}>Adjustments</th>
                <th className={`${TH} text-right`}>Payable</th>
                <th className={TH}>Status</th>
                <th className={TH} />
              </tr>
            </thead>
            <tbody>
              {returns.map((r) => (
                <tr key={r.id} className={TR}>
                  <td className={`${TD} text-[var(--color-text-primary)]`}>
                    {fmtDate(r.period_month, { month: "long", year: "numeric" })}
                    {r.reference ? <span className="block text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">{r.reference}</span> : null}
                  </td>
                  <td className={`${TD} text-right tabular-nums`}>{formatTaka(r.output_vat)}</td>
                  <td className={`${TD} text-right tabular-nums`}>{formatTaka(r.input_vat)}</td>
                  <td className={`${TD} text-right tabular-nums`}>{formatTaka(r.adjustments)}</td>
                  <td className={`${TD} text-right tabular-nums text-[var(--color-text-primary)]`}>{formatTaka(r.payable)}</td>
                  <td className={TD}>
                    <Badge tone={r.status === "paid" ? "success" : r.status === "filed" ? "warning" : "neutral"} className="capitalize">
                      {r.status}
                    </Badge>
                    {r.filed_on ? <span className="block text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">Filed {fmtDate(r.filed_on)}</span> : null}
                  </td>
                  <td className={TD}>
                    <VatReturnDialog
                      label="Edit"
                      variant="tertiary"
                      initial={{
                        id: r.id,
                        month: r.period_month.slice(0, 7),
                        outputVat: String(r.output_vat),
                        inputVat: String(r.input_vat),
                        adjustments: String(r.adjustments),
                        status: r.status as "draft" | "filed" | "paid",
                        filedOn: r.filed_on ?? "",
                        reference: r.reference ?? "",
                        notes: r.notes ?? "",
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        )}
        <p className="text-[length:var(--text-xs)] text-[var(--color-text-tertiary)]">
          Filing a return posts output VAT out of revenue, input VAT as a credit, and VAT payable. Changing a filed return posts the difference. Pay it with “Record VAT
          payment” → VAT on a filed return.
        </p>
      </section>
    </div>
  );
}
