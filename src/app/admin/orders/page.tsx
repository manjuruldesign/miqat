import { createClient } from "@/lib/supabase/server";

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("id, status, payment_status, total, placed_at")
    .order("placed_at", { ascending: false });

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold">Orders</h1>
      {orders && orders.length > 0 ? (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-neutral-500">
              <th className="py-2">Status</th>
              <th className="py-2">Payment</th>
              <th className="py-2">Total</th>
              <th className="py-2">Placed</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-neutral-100">
                <td className="py-2">{o.status}</td>
                <td className="py-2">{o.payment_status}</td>
                <td className="py-2">{o.total}</td>
                <td className="py-2">{new Date(o.placed_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-neutral-500">No orders yet.</p>
      )}
    </div>
  );
}
