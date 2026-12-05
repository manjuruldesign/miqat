import { getAccountViewer } from "@/lib/storefront/account-viewer";
import { PageHeader } from "@/components/storefront/account/ui";
import { ProfileForm } from "@/components/storefront/account/profile-form";

export default async function MyAccountPage() {
  const viewer = await getAccountViewer();
  return (
    <>
      <PageHeader title="My account" subtitle="Keep your details up to date so deliveries reach you without a call-back." />
      <ProfileForm
        signedIn={viewer.signedIn}
        name={viewer.fullName}
        email={viewer.email}
        phone={viewer.phone}
        details={viewer.details}
      />
    </>
  );
}
