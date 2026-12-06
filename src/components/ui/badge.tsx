import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | "default"
    | "terracotta"
    | "navy"
    | "pink"
    | "blue"
    | "success"
    | "warning"
    | "outline";
  size?: "sm" | "md" | "lg";
  dot?: boolean;
  icon?: React.ReactNode;
}

function Badge({
  className,
  variant = "default",
  size = "md",
  dot = false,
  icon,
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: "bg-[#F8DDD9] text-[#12324D] border-[#F4C7C3]/50",
    terracotta: "bg-pink-light text-terracotta-dark border-[#C75A4B]/30 font-semibold",
    navy: "bg-[#12324D] text-white border-transparent",
    pink: "bg-[#F4C7C3] text-[#12324D] border-[#E7A69B]",
    blue: "bg-[#2C5D7D]/15 text-[#2C5D7D] border-[#2C5D7D]/25 font-medium",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200 font-medium",
    warning: "bg-amber-50 text-amber-700 border-amber-200 font-medium",
    outline: "border border-[#E6D9D4] text-[#12324D] bg-white",
  };

  const dotColors = {
    default: "bg-[#C75A4B]",
    terracotta: "bg-[#C75A4B]",
    navy: "bg-[#F4C7C3]",
    pink: "bg-[#C75A4B]",
    blue: "bg-[#2C5D7D]",
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    outline: "bg-[#12324D]",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-[11px] rounded-md gap-1",
    md: "px-2.5 py-1 text-xs rounded-lg font-medium gap-1.5",
    lg: "px-3 py-1.5 text-sm rounded-xl font-medium gap-2",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center transition-colors border select-none leading-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotColors[variant])}
          aria-hidden="true"
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </div>
  );
}

export { Badge };
