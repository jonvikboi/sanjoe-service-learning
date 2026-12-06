import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { StudyPlanner } from "@/components/learning/study-planner";
import { MOCK_STUDENT } from "@/lib/mock-data/users";

export default function StudentPlannerPage() {
  return <DashboardLayoutShell user={MOCK_STUDENT}><StudyPlanner /></DashboardLayoutShell>;
}
