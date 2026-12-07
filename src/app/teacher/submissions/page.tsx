import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { TeacherSubmissionsView } from "@/components/lms/teacher/submissions-view";
import { MOCK_TEACHER } from "@/lib/mock-data/users";
import {
  getTeacherHomework,
  getTeacherSubmissions,
} from "@/lib/services/lms-service";

export default async function TeacherSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ hwId?: string; className?: string }>;
}) {
  const [submissions, assignments, resolvedParams] = await Promise.all([
    getTeacherSubmissions(),
    getTeacherHomework(),
    searchParams,
  ]);

  const initialAssignment =
    resolvedParams.hwId &&
    assignments.some((a) => a.id === resolvedParams.hwId)
      ? resolvedParams.hwId
      : "ALL";

  const initialClass =
    resolvedParams.className &&
    submissions.some((s) => s.className === resolvedParams.className)
      ? resolvedParams.className
      : "ALL";

  return (
    <DashboardLayoutShell user={MOCK_TEACHER}>
      <TeacherSubmissionsView
        initialSubmissions={submissions}
        assignments={assignments}
        initialAssignmentFilter={initialAssignment}
        initialClassFilter={initialClass}
      />
    </DashboardLayoutShell>
  );
}
