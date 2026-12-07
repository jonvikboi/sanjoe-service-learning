import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import {
  CardSkeleton,
  ListSkeleton,
  LoadingState,
  TableSkeleton,
} from "@/components/shared/loading-state";
import { UserProfile } from "@/types";

export function PortalLoadingView({
  user,
  variant = "cards",
}: {
  user: UserProfile;
  variant?: "cards" | "table";
}) {
  return (
    <DashboardLayoutShell user={user}>
      <div className="space-y-6 animate-fade-in">
        <LoadingState message="Loading SadanLearn workspace..." size="sm" className="py-4" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        {variant === "table" ? <TableSkeleton rows={5} cols={5} /> : <ListSkeleton items={4} />}
      </div>
    </DashboardLayoutShell>
  );
}
