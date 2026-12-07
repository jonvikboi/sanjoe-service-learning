import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface LmsPageHeaderProps {
  badge?: string;
  badgeVariant?: "default" | "terracotta" | "navy" | "pink" | "blue";
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
}

export function LmsPageHeader({
  badge,
  badgeVariant = "terracotta",
  title,
  description,
  backHref,
  backLabel = "Back to Dashboard",
  actions,
}: LmsPageHeaderProps) {
  return (
    <div className="space-y-3">
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C5D7D] hover:text-[#C75A4B] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </Link>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-5 border-b border-[#E6D9D4]">
        <div className="space-y-1.5 max-w-2xl">
          {badge && (
            <Badge variant={badgeVariant} size="sm">
              {badge}
            </Badge>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#12324D]">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
            {description}
          </p>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
