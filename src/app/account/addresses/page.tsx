import { PageHeader } from "@/components/storefront/account/ui";
import { AddressesPanel } from "@/components/storefront/account/addresses-panel";

export default function AddressesPage() {
  return (
    <>
      <PageHeader title="Addresses" subtitle="Save where you get deliveries so checkout takes seconds." />
      <AddressesPanel />
    </>
  );
}
