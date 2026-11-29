import { createClient } from "@/lib/supabase/server";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [{ count: productCount }, { count: orderCount }, { count: lowStockCount }] =
    await Promise.all([
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase
        .from("product_variants")
        .select("*", { count: "exact", head: true })
        .lte("reorder_threshold", 0), // placeholder until a stock view exists
    ]);

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg border border-neutral-200 p-4">
          <p className="text-sm text-neutral-500">Products</p>
          <p className="text-2xl font-semibold">{productCount ?? 0}</p>
        </div>
        <div className="rounded-lg border border-neutral-200 p-4">
          <p className="text-sm text-neutral-500">Orders</p>
          <p className="text-2xl font-semibold">{orderCount ?? 0}</p>
        </div>
        <div className="rounded-lg border border-neutral-200 p-4">
          <p className="text-sm text-neutral-500">Low stock flags</p>
          <p className="text-2xl font-semibold">{lowStockCount ?? 0}</p>
        </div>
      </div>
    </div>
  );
}
