"use client";

import { X } from "lucide-react";
import { useStore } from "@/lib/store";
import type { ColorScheme, ChartType } from "@/lib/types/widget";
import { COLOR_SCHEMES } from "@/lib/charts/colors";
import { GlassButton } from "@/components/ui/GlassButton";
import { GlassInput } from "@/components/ui/GlassInput";
import { cn } from "@/lib/utils/cn";

const COLOR_SCHEME_KEYS = Object.keys(COLOR_SCHEMES) as ColorScheme[];

const CHART_TYPES: { type: ChartType; label: string }[] = [
  { type: "bar", label: "Bar" },
  { type: "line", label: "Line" },
  { type: "pie", label: "Pie" },
  { type: "donut", label: "Donut" },
  { type: "area", label: "Area" },
  { type: "scatter", label: "Scatter" },
  { type: "bubble", label: "Bubble" },
  { type: "heatmap", label: "Heatmap" },
  { type: "treemap", label: "Treemap" },
];

export default function ChartConfigPanel() {
  const widgetId = useStore((s) => s.configPanelWidgetId);
  const setWidgetId = useStore((s) => s.setConfigPanelWidgetId);
  const widget = useStore((s) => (widgetId ? s.widgets[widgetId] : null));
  const updateWidgetConfig = useStore((s) => s.updateWidgetConfig);

  if (!widgetId || !widget) return null;

  const { config } = widget;
  const update = (partial: Parameters<typeof updateWidgetConfig>[1]) =>
    updateWidgetConfig(widgetId, partial);

  return (
    <div
      className="fixed right-0 top-0 h-full w-72 z-40 overflow-y-auto animate-slide-in"
      style={{
        background: "var(--bg-secondary)",
        borderLeft: "1px solid var(--border-subtle)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b sticky top-0 z-10" style={{ background: "var(--bg-secondary)", borderColor: "var(--border-subtle)" }}>
        <span className="text-sm font-semibold text-[var(--text-primary)]">Chart Settings</span>
        <button
          onClick={() => setWidgetId(null)}
          className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors"
        >
          <X size={15} />
        </button>
      </div>

      <div className="p-4 space-y-5">
        {/* Title */}
        <GlassInput
          label="Title"
          value={config.title}
          onChange={(e) => update({ title: e.target.value })}
        />

        {/* Chart type */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--text-secondary)]">Chart Type</label>
          <div className="grid grid-cols-3 gap-1">
            {CHART_TYPES.map(({ type, label }) => (
              <button
                key={type}
                onClick={() => update({ chartType: type })}
                className={cn(
                  "py-1.5 px-2 rounded-lg text-xs transition-colors",
                  config.chartType === type
                    ? "bg-[var(--accent-cyan)] text-black font-semibold"
                    : "glass text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Color scheme */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--text-secondary)]">Color Scheme</label>
          <div className="grid grid-cols-2 gap-1">
            {COLOR_SCHEME_KEYS.map((scheme) => {
              const colors = COLOR_SCHEMES[scheme].slice(0, 4);
              return (
                <button
                  key={scheme}
                  onClick={() => update({ colorScheme: scheme })}
                  className={cn(
                    "flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors",
                    config.colorScheme === scheme
                      ? "ring-1 ring-[var(--accent-cyan)]"
                      : "glass hover:bg-white/5"
                  )}
                >
                  <div className="flex gap-0.5">
                    {colors.map((c, i) => (
                      <div key={i} className="w-3 h-3 rounded-sm" style={{ background: c }} />
                    ))}
                  </div>
                  <span className="text-[var(--text-secondary)] capitalize">{scheme}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-[var(--text-secondary)]">Display Options</label>
          {[
            { key: "showGrid" as const, label: "Show Grid" },
            { key: "showLegend" as const, label: "Show Legend" },
            { key: "showTooltip" as const, label: "Show Tooltip" },
            { key: "showLabels" as const, label: "Show Labels" },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-[var(--text-secondary)]">{label}</span>
              <div
                onClick={() => update({ [key]: !config[key] })}
                className={cn(
                  "w-9 h-5 rounded-full transition-colors cursor-pointer",
                  config[key] ? "bg-[var(--accent-cyan)]" : "bg-white/10"
                )}
              >
                <div
                  className={cn(
                    "w-4 h-4 bg-white rounded-full mt-0.5 transition-transform shadow",
                    config[key] ? "translate-x-4 ml-0.5" : "translate-x-0 ml-0.5"
                  )}
                />
              </div>
            </label>
          ))}
        </div>

        {/* Chart-specific options */}
        {(config.chartType === "bar") && (
          <div className="space-y-3">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Bar Options</label>
            <div className="space-y-1">
              <label className="text-xs text-[var(--text-muted)]">Orientation</label>
              <div className="flex gap-1">
                {(["vertical", "horizontal"] as const).map((o) => (
                  <button key={o} onClick={() => update({ barOrientation: o })}
                    className={cn("flex-1 py-1 px-2 rounded-lg text-xs capitalize transition-colors",
                      config.barOrientation === o ? "bg-[var(--accent-cyan)] text-black" : "glass text-[var(--text-secondary)]")}>
                    {o}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {(config.chartType === "donut") && (
          <div className="space-y-2">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Donut Hole: {Math.round(config.donutHole * 100)}%</label>
            <input
              type="range" min="0" max="90" step="5"
              value={Math.round(config.donutHole * 100)}
              onChange={(e) => update({ donutHole: Number(e.target.value) / 100 })}
              className="w-full accent-[var(--accent-cyan)]"
            />
          </div>
        )}

        {(config.chartType === "line" || config.chartType === "area") && (
          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Interpolation</label>
            <div className="flex gap-1">
              {(["linear", "monotone", "step"] as const).map((i) => (
                <button key={i} onClick={() => update({ lineInterpolation: i })}
                  className={cn("flex-1 py-1 px-1 rounded-lg text-xs capitalize transition-colors",
                    config.lineInterpolation === i ? "bg-[var(--accent-cyan)] text-black" : "glass text-[var(--text-secondary)]")}>
                  {i}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
