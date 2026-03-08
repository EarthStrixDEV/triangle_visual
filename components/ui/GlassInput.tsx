"use client";

import { cn } from "@/lib/utils/cn";

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function GlassInput({ className, label, id, ...props }: GlassInputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-xs text-[var(--text-secondary)] font-medium">
          {label}
        </label>
      )}
      <input
        id={id}
        className={cn(
          "glass rounded-lg px-3 py-2 text-sm text-[var(--text-primary)]",
          "placeholder:text-[var(--text-muted)]",
          "focus:outline-none focus:border-[var(--accent-cyan)]/50",
          "transition-colors",
          className
        )}
        {...props}
      />
    </div>
  );
}
