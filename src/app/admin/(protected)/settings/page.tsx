import { requireAdmin } from "@/lib/auth/admin";
import { getSiteFile } from "@/lib/github/content";
import { Card, PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage() {
  await requireAdmin();
  const { settings, sha } = await getSiteFile();

  return (
    <>
      <PageHeader title="Site settings" description="Name, logo and details used across the whole site." />
      <Card>
        <SettingsForm initial={settings} sha={sha} />
      </Card>
    </>
  );
}

// Admin pages depend on the signed-in user, so they block on the server instead of prerendering.
export const instant = false;
