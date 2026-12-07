import { EntryForm } from "@/components/admin/finance/entry-form";
import { FCARD, PageHeader } from "@/components/admin/finance/ui";
import { getAccounts, listSuppliers } from "@/lib/finance/queries";
import { blankInitial } from "@/lib/finance/form-initial";

export default async function NewTransactionPage({ searchParams }: { searchParams: Promise<{ kind?: string; back?: string }> }) {
  const { kind, back } = await searchParams;
  const [accounts, suppliers] = await Promise.all([getAccounts(), listSuppliers()]);
  const returnTo = back && back.startsWith("/admin/finance") ? back : undefined;
  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <PageHeader title="Record transaction" description="Expenses, supplier payments, COD payouts, transfers and owner money. Sales post automatically from orders." />
      <section className={FCARD}>
        <EntryForm initial={blankInitial(kind)} accounts={accounts} suppliers={suppliers} returnTo={returnTo} />
      </section>
    </div>
  );
}
