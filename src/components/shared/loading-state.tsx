import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LoadingStateProps {
  message?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LoadingState({
  message = "Loading resources...",
  size = "md",
  className,
}: LoadingStateProps) {
  const spinnerSizes = {
    sm: "h-5 w-5",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  const textSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "flex flex-col items-center justify-center p-8 sm:p-12 text-center",
        className
      )}
    >
      <Loader2
        className={cn(
          "animate-spin text-[#C75A4B] mb-3",
          spinnerSizes[size]
        )}
      />
      <p className={cn("font-medium text-[#64748B]", textSizes[size])}>
        {message}
      </p>
    </div>
  );
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Loading card content"
      className={cn(
        "rounded-2xl border border-[#E6D9D4] bg-white p-6 animate-pulse space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="h-4 bg-[#F8DDD9] rounded-md w-1/3" />
        <div className="h-6 bg-[#E6D9D4]/60 rounded-lg w-16" />
      </div>
      <div className="h-6 bg-[#E6D9D4]/70 rounded-md w-3/4" />
      <div className="space-y-2 pt-2">
        <div className="h-3.5 bg-[#E6D9D4]/40 rounded-md w-full" />
        <div className="h-3.5 bg-[#E6D9D4]/40 rounded-md w-4/5" />
      </div>
      <div className="pt-3 border-t border-[#FAF7F3] flex items-center justify-between">
        <div className="h-3 bg-[#E6D9D4]/40 rounded w-20" />
        <div className="h-6 bg-[#F8DDD9]/80 rounded-lg w-16" />
      </div>
    </div>
  );
}

export function ListSkeleton({
  items = 4,
  className,
}: {
  items?: number;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-label="Loading list content"
      className={cn("space-y-3 animate-pulse", className)}
    >
      {Array.from({ length: items }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between p-4 rounded-xl border border-[#E6D9D4] bg-white gap-4"
        >
          <div className="flex items-center gap-3 w-full">
            <div className="h-10 w-10 rounded-lg bg-[#F8DDD9] shrink-0" />
            <div className="space-y-2 w-full max-w-md">
              <div className="h-4 bg-[#E6D9D4]/70 rounded w-3/5" />
              <div className="h-3 bg-[#E6D9D4]/40 rounded w-2/5" />
            </div>
          </div>
          <div className="h-8 w-20 bg-[#E6D9D4]/50 rounded-lg shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({
  rows = 5,
  cols = 4,
  className,
}: {
  rows?: number;
  cols?: number;
  className?: string;
}) {
  const columns = { gridTemplateColumns: `repeat(${Math.max(1, cols)}, minmax(0, 1fr))` };
  return (
    <div
      role="status"
      aria-label="Loading table content"
      className={cn(
        "rounded-2xl border border-[#E6D9D4] bg-white overflow-hidden animate-pulse",
        className
      )}
    >
      <div className="p-4 bg-[#FAF7F3] border-b border-[#E6D9D4] grid gap-4" style={columns}>
        {Array.from({ length: cols }).map((_, c) => (
          <div key={c} className="h-4 bg-[#E6D9D4] rounded w-3/4" />
        ))}
      </div>
      <div className="divide-y divide-[#FAF7F3]">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="p-4 grid gap-4 items-center" style={columns}>
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                className={cn(
                  "h-3.5 bg-[#E6D9D4]/50 rounded",
                  c === 0 ? "w-4/5" : "w-1/2"
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
