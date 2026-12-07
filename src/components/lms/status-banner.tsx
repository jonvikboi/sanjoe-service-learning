"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StatusBannerProps {
  type: "success" | "error";
  title?: string;
  message: string;
  onDismiss?: () => void;
  className?: string;
}

export function StatusBanner({
  type,
  title,
  message,
  onDismiss,
  className,
}: StatusBannerProps) {
  const isSuccess = type === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      aria-live="polite"
      className={cn(
        "flex items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm animate-fade-in",
        isSuccess
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : "border-[#C62828]/30 bg-rose-50 text-[#C62828]",
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#C62828]" />
        )}
        <div className="space-y-0.5">
          {title && <p className="font-semibold text-xs sm:text-sm">{title}</p>}
          <p className="text-xs sm:text-sm leading-relaxed">{message}</p>
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 opacity-70 hover:opacity-100 hover:bg-black/5 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
