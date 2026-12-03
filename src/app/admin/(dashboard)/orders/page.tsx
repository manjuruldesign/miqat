import Link from "next/link";
import { ReceiptText } from "iconsax-react";
import { listOrders } from "@/lib/orders/queries";
import type { OrderStatus } from "@/lib/dashboard/format";
import { formatBDT } from "@/lib/dashboard/format";
import type { PaymentStatus } from "@/lib/orders/queries";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { LinkButton } from "@/components/ui/button";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { EmptyState } from "@/components/admin/empty-state";

const STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  pending: "neutral",
  confirmed: "brand",
  shipped: "brand",
  delivered: "success",
  cancelled: "error",
  returned: "warning",
};

const PAYMENT_TONE: Record<PaymentStatus, BadgeTone> = {
  unpaid: "error",
  partial: "warning",
  paid: "success",
  refunded: "neutral",
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; payment?: string }>;
}) {
  const params = await searchParams;
  const search = params.q ?? "";
  const status = (params.status as OrderStatus | "all") ?? "all";
  const paymentStatus = (params.payment as PaymentStatus | "all") ?? "all";

  const { rows, error } = await listOrders({ search, status, paymentStatus });
  const hasFilters = Boolean(search) || status !== "all" || paymentStatus !== "all";

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <div>
        <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
          Orders
        </h1>
        <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
          Track fulfillment status and payments.
        </p>
      </div>

      <form className="flex flex-wrap items-center gap-[var(--spacing-md)]" method="get">
        <Input name="q" defaultValue={search} placeholder="Search by customer" containerClassName="w-full max-w-[280px]" />
        <Select
          name="status"
          defaultValue={status}
          containerClassName="w-[170px]"
          options={[
            { value: "all", label: "All statuses" },
            { value: "pending", label: "Pending" },
            { value: "confirmed", label: "Confirmed" },
            { value: "shipped", label: "Shipped" },
            { value: "delivered", label: "Delivered" },
            { value: "cancelled", label: "Cancelled" },
            { value: "returned", label: "Returned" },
          ]}
        />
        <Select
          name="payment"
          defaultValue={paymentStatus}
          containerClassName="w-[170px]"
          options={[
            { value: "all", label: "All payments" },
            { value: "unpaid", label: "Unpaid" },
            { value: "partial", label: "Partial" },
            { value: "paid", label: "Paid" },
            { value: "refunded", label: "Refunded" },
          ]}
        />
        <button
          type="submit"
          className="h-10 rounded-[var(--radius-full)] border border-[var(--color-border-default)] px-[var(--spacing-xl)] text-[length:var(--text-sm)] font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-secondary)]"
        >
          Apply
        </button>
        {hasFilters && (
          <LinkButton href="/admin/orders" variant="tertiary" size="xsmall">
            Clear filters
          </LinkButton>
        )}
      </form>

      {error ? (
        <EmptyState icon={ReceiptText} title="Couldn't load orders" description={error} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title={hasFilters ? "No orders match these filters" : "No orders yet"}
          description={
            hasFilters
              ? "Try a different search term or clear the filters."
              : "Orders placed from the storefront will show up here."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)]">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[var(--color-border-default)] text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Customer</th>
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Status</th>
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Payment</th>
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Items</th>
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Total</th>
                <th className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] font-medium">Placed</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr
                  key={o.id}
                  className="border-b border-[var(--color-border-default)] text-[length:var(--text-sm)] text-[var(--color-text-primary)] last:border-b-0 hover:bg-[var(--color-bg-secondary)]"
                >
                  <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)]">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium hover:text-[var(--color-brand-text)]">
                      {o.customerName ?? "Guest"}
                    </Link>
                  </td>
                  <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)]">
                    <Badge tone={STATUS_TONE[o.status]} className="capitalize">
                      {o.status}
                    </Badge>
                  </td>
                  <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)]">
                    <Badge tone={PAYMENT_TONE[o.paymentStatus]} className="capitalize">
                      {o.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                    {o.itemCount}
                  </td>
                  <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                    {formatBDT(o.total)}
                  </td>
                  <td className="px-[var(--spacing-xl)] py-[var(--spacing-lg)] text-[var(--color-text-secondary)]">
                    {new Date(o.placedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
