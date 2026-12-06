import * as React from "react";
import Link from "next/link";
import {
  FileUp,
  PlusCircle,
  Megaphone,
  CheckCircle2,
  BookOpen,
  Calendar,
  Sparkles,
  LucideIcon,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const quickActionIcons: Record<string, LucideIcon> = {
  FileUp,
  PlusCircle,
  Megaphone,
  CheckCircle2,
  BookOpen,
  Calendar,
  Sparkles,
};

export interface QuickActionProps {
  title: string;
  description: string;
  iconName?: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  colorVariant?: "terracotta" | "navy" | "blue" | "pink";
  className?: string;
}

export function QuickActionCard({
  title,
  description,
  iconName = "PlusCircle",
  icon,
  href,
  onClick,
  colorVariant = "terracotta",
  className,
}: QuickActionProps) {
  const Icon = quickActionIcons[iconName] || PlusCircle;

  const colorStyles = {
    terracotta: "hover:border-[#C75A4B] text-[#C75A4B] bg-[#F8DDD9]/40",
    navy: "hover:border-[#12324D] text-[#12324D] bg-[#12324D]/5",
    blue: "hover:border-[#2C5D7D] text-[#2C5D7D] bg-[#2C5D7D]/10",
    pink: "hover:border-[#F4C7C3] text-[#12324D] bg-[#F4C7C3]/30",
  };

  const content = (
    <>
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-xs border border-[#E6D9D4] group-hover:scale-105 transition-transform"
        aria-hidden="true"
      >
        {icon || <Icon className="h-6 w-6" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-bold text-base text-[#12324D] group-hover:text-[#C75A4B] transition-colors leading-snug">
            {title}
          </h4>
          <ArrowRight className="h-4 w-4 text-[#94A3B8] group-hover:text-[#C75A4B] group-hover:translate-x-1 transition-all shrink-0" />
        </div>
        <p className="mt-1 text-xs text-[#64748B] leading-relaxed line-clamp-2">
          {description}
        </p>
      </div>
    </>
  );

  const containerClasses = cn(
    "group flex items-start gap-4 rounded-2xl border border-[#E6D9D4] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md text-left w-full cursor-pointer",
    colorStyles[colorVariant],
    className
  );

  if (href) {
    return (
      <Link href={href} className={containerClasses}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={containerClasses}>
      {content}
    </button>
  );
}

// Re-export alias matching Member 2's spec
export { QuickActionCard as QuickAction };
