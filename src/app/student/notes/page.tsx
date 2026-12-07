import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { StudentNotesView } from "@/components/lms/student/notes-view";
import { MOCK_STUDENT } from "@/lib/mock-data/users";
import { getStudentNotes } from "@/lib/services/lms-service";

export default async function StudentNotesPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const [notes, resolvedParams] = await Promise.all([
    getStudentNotes(),
    searchParams,
  ]);

  const initialSubject =
    resolvedParams.subject &&
    notes.some((n) => n.subject === resolvedParams.subject)
      ? resolvedParams.subject
      : "ALL";

  return (
    <DashboardLayoutShell user={MOCK_STUDENT}>
      <StudentNotesView initialNotes={notes} initialSubject={initialSubject} />
    </DashboardLayoutShell>
  );
}
