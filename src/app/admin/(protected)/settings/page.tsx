import { getPublicSiteSettings } from "@/modules/catalog/queries";
import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";

export default async function AdminSettingsPage() {
  const settings = await getPublicSiteSettings();

  return (
    <div className="space-y-6">
      <h1 className="type-h1 text-ink">Website and marketplace settings</h1>
      <AdminSettingsForm settings={settings} />
    </div>
  );
}
