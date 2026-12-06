import { notFound } from "next/navigation";
import { getCustomerDetail } from "@/lib/customers/queries";
import { CustomerForm } from "@/components/admin/customers/customer-form";

export default async function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await getCustomerDetail(id);
  if (!c || c.row.status === "merged") notFound();
  return (
    <CustomerForm
      mode="edit"
      customerId={id}
      initial={{
        full_name: c.row.name,
        phone: c.row.phone ?? "",
        alt_phone: c.altPhone ?? "",
        email: c.row.email ?? "",
        source: c.row.source,
        social_handle: c.socialHandle ?? "",
      }}
    />
  );
}
