import { getAccountViewer } from "@/lib/storefront/account-viewer";
import { PageHeader } from "@/components/storefront/account/ui";
import { SettingsPanel } from "@/components/storefront/account/settings-panel";

export default async function SettingsPage() {
  const viewer = await getAccountViewer();
  return (
    <>
      <PageHeader title="Settings" subtitle="Choose how MIQAT talks to you and keep your account secure." />
      <SettingsPanel
        signedIn={viewer.signedIn}
        phone={viewer.phone}
        serverPrefs={viewer.prefs}
        passwordChangedAt={viewer.passwordChangedAt}
      />
    </>
  );
}
