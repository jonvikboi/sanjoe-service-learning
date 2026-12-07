import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { TeacherAnnouncementsView } from "@/components/lms/teacher/announcements-view";
import { MOCK_TEACHER } from "@/lib/mock-data/users";
import { getTeacherAnnouncements } from "@/lib/services/lms-service";

export default async function TeacherAnnouncementsPage() {
  const announcements = await getTeacherAnnouncements();

  return (
    <DashboardLayoutShell user={MOCK_TEACHER}>
      <TeacherAnnouncementsView initialAnnouncements={announcements} />
    </DashboardLayoutShell>
  );
}
