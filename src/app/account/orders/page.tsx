import { PageHeader } from "@/components/storefront/account/ui";
import { OrdersList } from "@/components/storefront/account/orders-list";
import { getCustomerOrders } from "@/lib/storefront/customer-orders";

export default async function MyOrdersPage() {
  const realOrders = await getCustomerOrders();
  return (
    <>
      <PageHeader title="My orders" subtitle="Track deliveries, reorder favourites and download invoices." />
      <OrdersList realOrders={realOrders} />
    </>
  );
}
