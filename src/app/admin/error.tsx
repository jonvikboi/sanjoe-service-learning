"use client";

import { PortalErrorView } from "@/components/lms/portal-error";
import { MOCK_ADMIN } from "@/lib/mock-data/users";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PortalErrorView
      user={MOCK_ADMIN}
      dashboardHref="/admin/dashboard"
      error={error}
      reset={reset}
    />
  );
}
