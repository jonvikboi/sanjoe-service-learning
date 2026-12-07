import { PortalLoadingView } from "@/components/lms/portal-loading";
import { MOCK_ADMIN } from "@/lib/mock-data/users";

export default function AdminLoading() {
  return <PortalLoadingView user={MOCK_ADMIN} variant="table" />;
}
