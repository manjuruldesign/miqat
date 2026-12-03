import { notFound } from "next/navigation";
import { getOrderDetail } from "@/lib/orders/queries";
import { formatBDT } from "@/lib/dashboard/format";
import { OrderStatusControls } from "@/components/admin/orders/order-status-controls";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { order, error } = await getOrderDetail(id);

  if (error || !order) notFound();

  return (
    <div className="flex flex-col gap-[var(--spacing-2xl)]">
      <div>
        <h1 className="text-[length:var(--text-display-xs)] font-medium leading-[var(--leading-display-xs)] text-[var(--color-text-primary)]">
          Order from {order.customerName ?? "Guest"}
        </h1>
        <p className="mt-1 text-[length:var(--text-sm)] text-[var(--color-text-secondary)]">
          Placed {new Date(order.placedAt).toLocaleString()}
        </p>
      </div>

      <OrderStatusControls orderId={order.id} status={order.status} paymentStatus={order.paymentStatus} />

      <div className="grid grid-cols-1 gap-[var(--spacing-2xl)] lg:grid-cols-3">
        <section className="flex flex-col gap-[var(--spacing-lg)] rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-[var(--spacing-2xl)] lg:col-span-2">
          <h2 className="text-[length:var(--text-md)] font-medium text-[var(--color-text-primary)]">Items</h2>
          <div className="overflow-hidden rounded-[var(--radius-2xl)] border border-[var(--color-border-default)]">
            <table className="w-full text-left text-[length:var(--text-sm)]">
              <thead>
                <tr className="border-b border-[var(--color-border-default)] text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">
                  <th className="px-[var(--spacing-lg)] py-[var(--spacing-md)] font-medium">Product</th>
                  <th className="px-[var(--spacing-lg)] py-[var(--spacing-md)] font-medium">Qty</th>
                  <th className="px-[var(--spacing-lg)] py-[var(--spacing-md)] font-medium">Unit price</th>
                  <th className="px-[var(--spacing-lg)] py-[var(--spacing-md)] font-medium">Line total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b border-[var(--color-border-default)] last:border-b-0">
                    <td className="px-[var(--spacing-lg)] py-[var(--spacing-md)]">
                      <div className="font-medium text-[var(--color-text-primary)]">
                        {item.productName}
                        {item.variantLabel ? ` — ${item.variantLabel}` : ""}
                      </div>
                      <div className="text-[length:var(--text-xs)] text-[var(--color-text-secondary)]">{item.skuCode}</div>
                    </td>
                    <td className="px-[var(--spacing-lg)] py-[var(--spacing-md)] text-[var(--color-text-secondary)]">
                      {item.quantity}
                    </td>
                    <td className="px-[var(--spacing-lg)] py-[var(--spacing-md)] text-[var(--color-text-secondary)]">
                      {formatBDT(item.unitPrice)}
                    </td>
                    <td className="px-[var(--spacing-lg)] py-[var(--spacing-md)] text-[var(--color-text-secondary)]">
                      {formatBDT(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="flex flex-col gap-2 text-[length:var(--text-sm)]">
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-secondary)]">Subtotal</dt>
              <dd className="text-[var(--color-text-primary)]">{formatBDT(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-secondary)]">Discount</dt>
              <dd className="text-[var(--color-text-primary)]">-{formatBDT(order.discount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--color-text-secondary)]">Shipping</dt>
              <dd className="text-[var(--color-text-primary)]">{formatBDT(order.shippingFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-[var(--color-border-default)] pt-2 font-medium text-[var(--color-text-primary)]">
              <dt>Total</dt>
              <dd>{formatBDT(order.total)}</dd>
            </div>
          </dl>
        </section>

        <section className="flex flex-col gap-[var(--spacing-lg)] rounded-[var(--radius-3xl)] border border-[var(--color-border-default)] bg-[var(--color-bg-primary)] p-[var(--spacing-2xl)]">
          <h2 className="text-[length:var(--text-md)] font-medium text-[var(--color-text-primary)]">Customer</h2>
          <dl className="flex flex-col gap-2 text-[length:var(--text-sm)]">
            <div>
              <dt className="text-[var(--color-text-secondary)]">Name</dt>
              <dd className="text-[var(--color-text-primary)]">{order.customerName ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Email</dt>
              <dd className="text-[var(--color-text-primary)]">{order.customerEmail ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Phone</dt>
              <dd className="text-[var(--color-text-primary)]">{order.customerPhone ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Shipping address</dt>
              <dd className="text-[var(--color-text-primary)]">{order.shippingAddress ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Payment method</dt>
              <dd className="text-[var(--color-text-primary)]">{order.paymentMethod ?? "—"}</dd>
            </div>
            {order.notes && (
              <div>
                <dt className="text-[var(--color-text-secondary)]">Notes</dt>
                <dd className="text-[var(--color-text-primary)]">{order.notes}</dd>
              </div>
            )}
          </dl>
        </section>
      </div>
    </div>
  );
}
