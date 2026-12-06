import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { LanguageLab } from "@/components/learning/language-lab";
import { MOCK_STUDENT } from "@/lib/mock-data/users";

export default function StudentLanguagesPage() {
  return <DashboardLayoutShell user={MOCK_STUDENT}><LanguageLab /></DashboardLayoutShell>;
}
