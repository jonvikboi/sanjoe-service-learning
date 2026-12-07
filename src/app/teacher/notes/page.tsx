import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { TeacherNotesManagerView } from "@/components/lms/teacher/notes-manager-view";
import { MOCK_TEACHER } from "@/lib/mock-data/users";
import { getTeacherNotes } from "@/lib/services/lms-service";

export default async function TeacherNotesPage() {
  const notes = await getTeacherNotes();

  return (
    <DashboardLayoutShell user={MOCK_TEACHER}>
      <TeacherNotesManagerView initialNotes={notes} />
    </DashboardLayoutShell>
  );
}
