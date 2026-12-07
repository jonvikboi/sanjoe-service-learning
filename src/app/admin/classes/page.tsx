import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { AdminClassesView } from "@/components/lms/admin/classes-admin-view";
import { MOCK_ADMIN } from "@/lib/mock-data/users";
import { getAdminClasses } from "@/lib/services/lms-service";

export default async function AdminClassesPage() {
  const classes = await getAdminClasses();

  return (
    <DashboardLayoutShell user={MOCK_ADMIN}>
      <AdminClassesView initialClasses={classes} />
    </DashboardLayoutShell>
  );
}
