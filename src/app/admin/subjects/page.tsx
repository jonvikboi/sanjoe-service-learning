import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { AdminSubjectsView } from "@/components/lms/admin/subjects-admin-view";
import { MOCK_ADMIN } from "@/lib/mock-data/users";
import { getAdminSubjects } from "@/lib/services/lms-service";

export default async function AdminSubjectsPage() {
  const subjects = await getAdminSubjects();

  return (
    <DashboardLayoutShell user={MOCK_ADMIN}>
      <AdminSubjectsView initialSubjects={subjects} />
    </DashboardLayoutShell>
  );
}
