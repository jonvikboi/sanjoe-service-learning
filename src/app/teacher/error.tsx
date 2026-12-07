"use client";

import { PortalErrorView } from "@/components/lms/portal-error";
import { MOCK_TEACHER } from "@/lib/mock-data/users";

export default function TeacherError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PortalErrorView
      user={MOCK_TEACHER}
      dashboardHref="/teacher/dashboard"
      error={error}
      reset={reset}
    />
  );
}
