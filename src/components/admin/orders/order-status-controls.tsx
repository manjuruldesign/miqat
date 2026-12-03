"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { updateOrderStatus, updatePaymentStatus } from "@/lib/orders/actions";
import type { OrderStatus } from "@/lib/dashboard/format";
import type { PaymentStatus } from "@/lib/orders/queries";

export function OrderStatusControls({
  orderId,
  status,
  paymentStatus,
}: {
  orderId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [nextStatus, setNextStatus] = React.useState<OrderStatus>(status);
  const [nextPayment, setNextPayment] = React.useState<PaymentStatus>(paymentStatus);
  const [error, setError] = React.useState<string | null>(null);

  const statusChanged = nextStatus !== status;
  const paymentChanged = nextPayment !== paymentStatus;

  function save() {
    setError(null);
    startTransition(async () => {
      if (statusChanged) {
        const result = await updateOrderStatus(orderId, nextStatus);
        if (!result.success) {
          setError(result.error);
          setNextStatus(status);
          return;
        }
      }
      if (paymentChanged) {
        const result = await updatePaymentStatus(orderId, nextPayment);
        if (!result.success) {
          setError(result.error);
          setNextPayment(paymentStatus);
          return;
        }
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-[var(--spacing-lg)] rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-[var(--spacing-2xl)]">
      <h2 className="text-[length:var(--text-md)] font-medium text-[var(--color-text-primary)]">
        Fulfillment
      </h2>
      {error && (
        <p className="text-[length:var(--text-sm)] text-[var(--color-error-500)]">{error}</p>
      )}
      <div className="grid grid-cols-1 gap-[var(--spacing-lg)] sm:grid-cols-2">
        <Select
          label="Order status"
          value={nextStatus}
          onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
          options={[
            { value: "pending", label: "Pending" },
            { value: "confirmed", label: "Confirmed" },
            { value: "shipped", label: "Shipped" },
            { value: "delivered", label: "Delivered" },
            { value: "cancelled", label: "Cancelled" },
            { value: "returned", label: "Returned" },
          ]}
        />
        <Select
          label="Payment status"
          value={nextPayment}
          onChange={(e) => setNextPayment(e.target.value as PaymentStatus)}
          options={[
            { value: "unpaid", label: "Unpaid" },
            { value: "partial", label: "Partial" },
            { value: "paid", label: "Paid" },
            { value: "refunded", label: "Refunded" },
          ]}
        />
      </div>
      <div className="flex justify-end">
        <Button onClick={save} disabled={pending || (!statusChanged && !paymentChanged)} size="small">
          {pending ? "Saving…" : "Save"}
        </Button>
      </div>
    </div>
  );
}
