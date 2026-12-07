import { PortalLoadingView } from "@/components/lms/portal-loading";
import { MOCK_STUDENT } from "@/lib/mock-data/users";

export default function StudentLoading() {
  return <PortalLoadingView user={MOCK_STUDENT} variant="cards" />;
}
