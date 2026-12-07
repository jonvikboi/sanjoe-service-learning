import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { StudentClassesView } from "@/components/lms/student/classes-view";
import { MOCK_STUDENT } from "@/lib/mock-data/users";
import { getStudentClasses } from "@/lib/services/lms-service";

export default async function StudentClassesPage() {
  const classes = await getStudentClasses();

  return (
    <DashboardLayoutShell user={MOCK_STUDENT}>
      <StudentClassesView initialClasses={classes} />
    </DashboardLayoutShell>
  );
}
