import { getAdminMe, getAllSettings } from "@/lib/settings/admin";
import { PaymentsForm } from "@/components/admin/settings/settings-forms";

export default async function Page() {
  const [{ settings }, me] = await Promise.all([getAllSettings(), getAdminMe()]);
  return <PaymentsForm initial={settings.payments} readOnly={me?.role !== "admin"} />;
}
