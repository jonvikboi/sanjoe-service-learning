"use client";

import { PortalErrorView } from "@/components/lms/portal-error";
import { MOCK_STUDENT } from "@/lib/mock-data/users";

export default function StudentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PortalErrorView
      user={MOCK_STUDENT}
      dashboardHref="/student/dashboard"
      error={error}
      reset={reset}
    />
  );
}
