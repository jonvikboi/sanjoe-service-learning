import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { AdminTeachersView } from "@/components/lms/admin/teachers-admin-view";
import { MOCK_ADMIN } from "@/lib/mock-data/users";
import { getAdminTeachers } from "@/lib/services/lms-service";

export default async function AdminTeachersPage() {
  const teachers = await getAdminTeachers();

  return (
    <DashboardLayoutShell user={MOCK_ADMIN}>
      <AdminTeachersView initialTeachers={teachers} />
    </DashboardLayoutShell>
  );
}
