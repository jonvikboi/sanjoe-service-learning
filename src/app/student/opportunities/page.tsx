import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { LearningCatalog } from "@/components/learning/learning-catalog";
import { loadLearningCatalog } from "@/lib/ai/learning-catalog";
import { MOCK_STUDENT } from "@/lib/mock-data/users";

export default async function StudentOpportunitiesPage() {
  const items = await loadLearningCatalog("career");
  return (
    <DashboardLayoutShell user={MOCK_STUDENT}>
      <LearningCatalog title="Career Corner" intro="Explore pathways and official portals. This starter directory does not track active openings or deadlines; verify those with each organiser." items={items} />
    </DashboardLayoutShell>
  );
}
