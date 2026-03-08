"use client";

import { cn } from "@/lib/utils/cn";

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "accent" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
}

export function GlassButton({
  className,
  variant = "default",
  size = "md",
  children,
  ...props
}: GlassButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        size === "sm" && "px-3 py-1.5 text-xs",
        size === "md" && "px-4 py-2 text-sm",
        size === "lg" && "px-5 py-2.5 text-base",
        variant === "default" && "glass glass-hover text-[var(--text-primary)]",
        variant === "accent" &&
          "bg-[var(--accent-cyan)] text-black hover:bg-cyan-400 font-semibold",
        variant === "danger" &&
          "bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30",
        variant === "ghost" &&
          "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
