import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { AdminContentView } from "@/components/lms/admin/content-admin-view";
import { MOCK_ADMIN } from "@/lib/mock-data/users";
import { getEducationalContent } from "@/lib/services/lms-service";

export default async function AdminContentPage() {
  const content = await getEducationalContent();

  return (
    <DashboardLayoutShell user={MOCK_ADMIN}>
      <AdminContentView initialContent={content} />
    </DashboardLayoutShell>
  );
}
