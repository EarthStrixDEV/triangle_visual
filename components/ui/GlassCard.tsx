"use client";

import { cn } from "@/lib/utils/cn";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: "cyan" | "purple" | false;
}

export function GlassCard({ className, glow, children, ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass rounded-xl",
        glow === "cyan" && "glow-cyan",
        glow === "purple" && "glow-purple",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
