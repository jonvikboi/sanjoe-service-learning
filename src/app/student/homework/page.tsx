import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { StudentHomeworkView } from "@/components/lms/student/homework-view";
import { MOCK_STUDENT } from "@/lib/mock-data/users";
import { getStudentHomework } from "@/lib/services/lms-service";

export default async function StudentHomeworkPage() {
  const homework = await getStudentHomework();

  return (
    <DashboardLayoutShell user={MOCK_STUDENT}>
      <StudentHomeworkView initialHomework={homework} />
    </DashboardLayoutShell>
  );
}
