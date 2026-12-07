import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { TeacherContentManagerView } from "@/components/lms/teacher/content-manager-view";
import { MOCK_TEACHER } from "@/lib/mock-data/users";
import { getEducationalContent } from "@/lib/services/lms-service";

export default async function TeacherContentPage() {
  const content = await getEducationalContent();

  return (
    <DashboardLayoutShell user={MOCK_TEACHER}>
      <TeacherContentManagerView initialContent={content} />
    </DashboardLayoutShell>
  );
}
