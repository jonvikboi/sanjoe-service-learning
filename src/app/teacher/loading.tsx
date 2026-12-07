import { PortalLoadingView } from "@/components/lms/portal-loading";
import { MOCK_TEACHER } from "@/lib/mock-data/users";

export default function TeacherLoading() {
  return <PortalLoadingView user={MOCK_TEACHER} variant="cards" />;
}
