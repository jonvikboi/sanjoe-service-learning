import * as React from "react";
import {
  ClipboardList,
  BookOpen,
  Flame,
  GraduationCap,
  FileCheck2,
  Users,
  School,
  Library,
  TrendingUp,
  TrendingDown,
  LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DashboardStat as DashboardStatType } from "@/types";

const iconMap: Record<string, LucideIcon> = {
  ClipboardList,
  BookOpen,
  Flame,
  GraduationCap,
  FileCheck2,
  Users,
  School,
  Library,
  TrendingUp,
};

export interface StatCardProps extends DashboardStatType {
  className?: string;
  onClick?: () => void;
}

export function StatCard({
  label,
  value,
  subtext,
  iconName,
  trend,
  accentColor = "terracotta",
  className,
  onClick,
}: StatCardProps) {
  const Icon = iconMap[iconName] || BookOpen;

  const accentStyles = {
    terracotta: {
      iconBg: "bg-[#F8DDD9]",
      iconColor: "text-[#C75A4B]",
      border: "border-l-4 border-l-[#C75A4B]",
    },
    navy: {
      iconBg: "bg-[#12324D]/10",
      iconColor: "text-[#12324D]",
      border: "border-l-4 border-l-[#12324D]",
    },
    pink: {
      iconBg: "bg-[#F4C7C3]",
      iconColor: "text-[#12324D]",
      border: "border-l-4 border-l-[#F4C7C3]",
    },
    blue: {
      iconBg: "bg-[#2C5D7D]/15",
      iconColor: "text-[#2C5D7D]",
      border: "border-l-4 border-l-[#2C5D7D]",
    },
    success: {
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-700",
      border: "border-l-4 border-l-emerald-600",
    },
  };

  const currentAccent = accentStyles[accentColor] || accentStyles.terracotta;

  return (
    <div
      onClick={onClick}
      onKeyDown={onClick ? (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      } : undefined}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={cn(
        "rounded-2xl border border-[#E6D9D4] bg-white p-5 shadow-[0_2px_8px_rgba(18,50,77,0.04)] transition-all duration-200 hover:shadow-[0_6px_16px_rgba(18,50,77,0.08)] hover:border-[#C75A4B]/40",
        currentAccent.border,
        onClick && "cursor-pointer active:scale-[0.99]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] truncate">
            {label}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#12324D]">
            {value}
          </p>
          <div className="mt-1 flex items-center gap-2">
            {trend && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 text-xs font-semibold",
                  trend.isPositive ? "text-emerald-600" : "text-amber-600"
                )}
              >
                {trend.isPositive ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                <span>{trend.value}</span>
              </span>
            )}
            {subtext && (
              <p className="text-xs text-[#64748B] line-clamp-1">{subtext}</p>
            )}
          </div>
        </div>

        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
            currentAccent.iconBg,
            currentAccent.iconColor
          )}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

// Re-export alias matching Member 2's spec
export { StatCard as DashboardStat };
