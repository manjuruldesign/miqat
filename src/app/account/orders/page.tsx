import { PageHeader } from "@/components/storefront/account/ui";
import { OrdersList } from "@/components/storefront/account/orders-list";

export default function MyOrdersPage() {
  return (
    <>
      <PageHeader title="My orders" subtitle="Track deliveries, reorder favourites and download invoices." />
      <OrdersList />
    </>
  );
}
