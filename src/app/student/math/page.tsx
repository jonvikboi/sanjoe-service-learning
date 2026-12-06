import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { MathSolverClient } from "@/components/learning/math/math-solver-client";
import { MOCK_STUDENT } from "@/lib/mock-data/users";

export default function StudentMathPage() {
  return (
    <DashboardLayoutShell user={MOCK_STUDENT}>
      <MathSolverClient />
    </DashboardLayoutShell>
  );
}
