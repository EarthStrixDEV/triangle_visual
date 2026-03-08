import * as d3 from "d3";
import type { ColorScheme } from "../types/widget";

export const COLOR_SCHEMES: Record<ColorScheme, string[]> = {
  "cyan-purple": [
    "#00d4ff", "#a855f7", "#06b6d4", "#7c3aed", "#22d3ee", "#9333ea",
    "#67e8f9", "#c084fc",
  ],
  ocean: [
    "#0ea5e9", "#0284c7", "#06b6d4", "#0891b2", "#0369a1", "#164e63",
    "#38bdf8", "#7dd3fc",
  ],
  fire: [
    "#ef4444", "#f97316", "#eab308", "#dc2626", "#ea580c", "#ca8a04",
    "#f87171", "#fb923c",
  ],
  matrix: [
    "#22c55e", "#16a34a", "#15803d", "#166534", "#86efac", "#4ade80",
    "#bbf7d0", "#dcfce7",
  ],
  neon: [
    "#f0abfc", "#e879f9", "#a21caf", "#86efac", "#4ade80", "#facc15",
    "#fb923c", "#60a5fa",
  ],
  mono: [
    "#f8fafc", "#e2e8f0", "#cbd5e1", "#94a3b8", "#64748b", "#475569",
    "#334155", "#1e293b",
  ],
};

export function getColorScale(
  scheme: ColorScheme,
  domain: string[]
): (val: string) => string {
  const colors = COLOR_SCHEMES[scheme];
  const scale = d3.scaleOrdinal(colors).domain(domain);
  return (val: string) => scale(val);
}

export function getSequentialScale(
  scheme: ColorScheme,
  domain: [number, number]
): (val: number) => string {
  const colors = COLOR_SCHEMES[scheme];
  return d3
    .scaleSequential()
    .domain(domain)
    .interpolator(
      d3.interpolateRgbBasis([colors[colors.length - 1], colors[0]])
    ) as (val: number) => string;
}
