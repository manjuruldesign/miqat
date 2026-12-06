import Link from "next/link";
import { customerOptions, listSellableVariants } from "@/lib/orders/queries";
import { orderFormOptions } from "@/lib/orders/form-options";
import { OrderForm } from "@/components/admin/orders/order-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Create order · Orders" };

export default async function NewOrderPage() {
  const [variants, customers, opts] = await Promise.all([listSellableVariants(), customerOptions(), orderFormOptions()]);
  return (
    <div className="flex flex-col gap-[var(--spacing-xl)]">
      <Link href="/admin/orders" className="w-fit text-[length:var(--text-sm)] text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]">← Orders</Link>
      <div className="flex flex-col gap-1">
        <h1 className="text-[length:var(--text-2xl)] font-medium">Create order</h1>
        <p className="text-[length:var(--text-sm)] text-[var(--color-text-tertiary)]">For orders taken by phone, Messenger, WhatsApp or in person.</p>
      </div>
      <OrderForm mode="create" variants={variants} customers={customers} zones={opts.zones} paymentMethods={opts.paymentMethods} freeDeliveryMin={opts.freeDeliveryMin} />
    </div>
  );
}
