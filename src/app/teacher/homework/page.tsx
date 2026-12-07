import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { TeacherHomeworkManagerView } from "@/components/lms/teacher/homework-manager-view";
import { MOCK_TEACHER } from "@/lib/mock-data/users";
import { getTeacherHomework } from "@/lib/services/lms-service";

export default async function TeacherHomeworkPage() {
  const homework = await getTeacherHomework();

  return (
    <DashboardLayoutShell user={MOCK_TEACHER}>
      <TeacherHomeworkManagerView initialHomework={homework} />
    </DashboardLayoutShell>
  );
}
