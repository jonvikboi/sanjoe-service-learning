"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectFieldProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: SelectOption[];
}

export const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ className, label, error, helperText, options, id, ...props }, ref) => {
    const generatedId = React.useId();
    const selectId = id || (label ? `select-${generatedId}` : undefined);
    const errorId = error ? `error-${generatedId}` : undefined;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold text-[#12324D] select-none"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "flex h-11 w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-[#1F2328] transition-all duration-200 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
            error
              ? "border-[#C62828] focus-visible:ring-2 focus-visible:ring-[#C62828]/20"
              : "border-[#E6D9D4] focus-visible:border-[#C75A4B] focus-visible:ring-2 focus-visible:ring-[#C75A4B]/20",
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="flex items-center gap-1 text-xs text-[#C62828] font-medium"
          >
            <AlertCircle className="h-3 w-3 shrink-0" />
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="text-xs text-[#64748B]">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
SelectField.displayName = "SelectField";

export interface TextareaFieldProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const TextareaField = React.forwardRef<
  HTMLTextAreaElement,
  TextareaFieldProps
>(({ className, label, error, helperText, id, ...props }, ref) => {
  const generatedId = React.useId();
  const textareaId = id || (label ? `textarea-${generatedId}` : undefined);
  const errorId = error ? `error-${generatedId}` : undefined;

  return (
    <div className="w-full space-y-1.5 text-left">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-xs font-semibold text-[#12324D] select-none"
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "flex min-h-[100px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1F2328] placeholder:text-[#94A3B8] transition-all duration-200 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          error
            ? "border-[#C62828] focus-visible:ring-2 focus-visible:ring-[#C62828]/20"
            : "border-[#E6D9D4] focus-visible:border-[#C75A4B] focus-visible:ring-2 focus-visible:ring-[#C75A4B]/20",
          className
        )}
        {...props}
      />
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-1 text-xs text-[#C62828] font-medium"
        >
          <AlertCircle className="h-3 w-3 shrink-0" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="text-xs text-[#64748B]">{helperText}</p>
      ) : null}
    </div>
  );
});
TextareaField.displayName = "TextareaField";
