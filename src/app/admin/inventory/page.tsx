import { createClient } from "@/lib/supabase/server";

export default async function AdminInventoryPage() {
  const supabase = await createClient();
  const { data: batches } = await supabase
    .from("inventory_batches")
    .select(
      "id, purchase_date, purchase_quantity, remaining_quantity, landed_unit_cost, product_variants(sku_code, variant_label)"
    )
    .order("purchase_date", { ascending: false });

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold">Inventory</h1>
      {batches && batches.length > 0 ? (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-neutral-500">
              <th className="py-2">SKU</th>
              <th className="py-2">Purchased</th>
              <th className="py-2">Remaining</th>
              <th className="py-2">Landed cost</th>
              <th className="py-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {batches.map((b) => (
              <tr key={b.id} className="border-b border-neutral-100">
                <td className="py-2">{b.product_variants?.sku_code}</td>
                <td className="py-2">{b.purchase_quantity}</td>
                <td className="py-2">{b.remaining_quantity}</td>
                <td className="py-2">{b.landed_unit_cost}</td>
                <td className="py-2">{new Date(b.purchase_date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-neutral-500">No inventory batches yet.</p>
      )}
    </div>
  );
}
