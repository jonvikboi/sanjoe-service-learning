import * as React from "react";
import Link from "next/link";
import { FolderOpen, LucideIcon } from "lucide-react";
import { Button, buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  secondaryActionHref?: string;
  variant?: "default" | "card" | "compact";
  className?: string;
}

export function EmptyState({
  icon: Icon = FolderOpen,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  secondaryActionLabel,
  onSecondaryAction,
  secondaryActionHref,
  variant = "default",
  className,
}: EmptyStateProps) {
  const isCompact = variant === "compact";

  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center text-center",
        variant === "default" &&
          "p-8 sm:p-12 rounded-2xl border border-dashed border-[#E6D9D4] bg-[#FFFDF9]",
        variant === "card" &&
          "p-8 sm:p-12 rounded-2xl border border-[#E6D9D4] bg-white shadow-xs",
        variant === "compact" &&
          "p-6 rounded-xl border border-dashed border-[#E6D9D4] bg-[#FFFDF9]",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-2xl bg-[#F8DDD9] text-[#C75A4B] mb-4 shrink-0",
          isCompact ? "h-10 w-10" : "h-14 w-14"
        )}
        aria-hidden="true"
      >
        <Icon className={isCompact ? "h-5 w-5" : "h-7 w-7"} />
      </div>

      <h3
        className={cn(
          "font-bold text-[#12324D]",
          isCompact ? "text-base" : "text-lg"
        )}
      >
        {title}
      </h3>

      <p
        className={cn(
          "mt-1.5 text-xs sm:text-sm text-[#64748B] max-w-sm leading-relaxed",
          isCompact && "text-xs"
        )}
      >
        {description}
      </p>

      {/* Action buttons */}
      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && (
            actionHref ? (
              <Link href={actionHref} className={buttonStyles({ size: "sm" })}>{actionLabel}</Link>
            ) : (
              <Button size="sm" onClick={onAction}>
                {actionLabel}
              </Button>
            )
          )}

          {secondaryActionLabel && (
            secondaryActionHref ? (
              <Link href={secondaryActionHref} className={buttonStyles({ size: "sm", variant: "outline" })}>
                {secondaryActionLabel}
              </Link>
            ) : (
              <Button size="sm" variant="outline" onClick={onSecondaryAction}>
                {secondaryActionLabel}
              </Button>
            )
          )}
        </div>
      )}
    </div>
  );
}
