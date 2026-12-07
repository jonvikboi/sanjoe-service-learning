import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { AdminStudentsView } from "@/components/lms/admin/students-admin-view";
import { MOCK_ADMIN } from "@/lib/mock-data/users";
import { getAdminStudents } from "@/lib/services/lms-service";

export default async function AdminStudentsPage() {
  const students = await getAdminStudents();

  return (
    <DashboardLayoutShell user={MOCK_ADMIN}>
      <AdminStudentsView initialStudents={students} />
    </DashboardLayoutShell>
  );
}
