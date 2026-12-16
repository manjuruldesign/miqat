import { PageHeader } from "@/components/storefront/account/ui";
import { AddressesPanel } from "@/components/storefront/account/addresses-panel";

export default function AddressesPage() {
  return (
    <>
      <PageHeader title="Addresses" subtitle="Save your addresses and check out in seconds." />
      <AddressesPanel />
    </>
  );
}
