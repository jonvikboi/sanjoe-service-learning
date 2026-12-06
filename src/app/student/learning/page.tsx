import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { LearningCatalog } from "@/components/learning/learning-catalog";
import { loadLearningCatalog } from "@/lib/ai/learning-catalog";
import { MOCK_STUDENT } from "@/lib/mock-data/users";

export default async function StudentLearningPage() {
  const items = await loadLearningCatalog("learning");
  return (
    <DashboardLayoutShell user={MOCK_STUDENT}>
      <LearningCatalog title="Learning & Discovery Hub" intro="Explore starter activities across six topics. This curated starter collection is available without AI or a database." items={items} />
    </DashboardLayoutShell>
  );
}
