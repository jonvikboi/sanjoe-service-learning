"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";
import { DashboardLayoutShell } from "@/components/dashboard/dashboard-layout-shell";
import { Button, buttonStyles } from "@/components/ui/button";
import { UserProfile } from "@/types";

export function PortalErrorView({
  user,
  dashboardHref,
  error,
  reset,
}: {
  user: UserProfile;
  dashboardHref: string;
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <DashboardLayoutShell user={user}>
      <div
        role="alert"
        className="rounded-3xl border border-[#C62828]/30 bg-white p-8 sm:p-10 text-center max-w-xl mx-auto my-8 space-y-4 shadow-xs"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-[#C62828] border border-rose-200">
          <AlertCircle className="h-7 w-7" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#12324D]">
          Unable to load this portal section
        </h1>
        <p className="text-sm text-[#64748B] leading-relaxed">
          {error.message || "An unexpected error occurred while loading your SadanLearn data."}
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={reset}
          >
            Try Again
          </Button>
          <Link
            href={dashboardHref}
            className={buttonStyles({ variant: "outline" })}
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    </DashboardLayoutShell>
  );
}
