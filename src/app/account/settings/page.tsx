import { PageHeader } from "@/components/storefront/account/ui";
import { SettingsPanel } from "@/components/storefront/account/settings-panel";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" subtitle="Choose how MIQAT talks to you and keep your account secure." />
      <SettingsPanel />
    </>
  );
}
