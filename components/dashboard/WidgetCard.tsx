"use client";

import { useRef, useState } from "react";
import { Settings, Columns, Copy, X, Download, GripHorizontal, MoreHorizontal, Sparkles, Loader2 } from "lucide-react";
import { useStore } from "@/lib/store";
import ChartRenderer from "@/components/charts/ChartRenderer";
import { useExport } from "@/hooks/useExport";
import { SOURCE_TYPE_META } from "@/lib/utils/sourceTypes";
import { COLOR_SCHEMES } from "@/lib/charts/colors";

interface Props {
  widgetId: string;
}

export default function WidgetCard({ widgetId }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const widget = useStore((s) => s.widgets[widgetId]);
  const datasets = useStore((s) => s.datasets);
  const removeWidget = useStore((s) => s.removeWidget);
  const duplicateWidget = useStore((s) => s.duplicateWidget);
  const setConfigPanelWidgetId = useStore((s) => s.setConfigPanelWidgetId);
  const setMappingModalWidgetId = useStore((s) => s.setMappingModalWidgetId);
  const updateWidgetInsights = useStore((s) => s.updateWidgetInsights);
  const { exportWidget } = useExport();
  const [loadingInsights, setLoadingInsights] = useState(false);

  if (!widget) return null;

  const dataset = widget.config.datasetId ? datasets[widget.config.datasetId] ?? null : null;
  const sourceMeta = dataset ? SOURCE_TYPE_META[dataset.source.kind] : null;
  const schemeColors = COLOR_SCHEMES[widget.config.colorScheme].slice(0, 4);

  const handleExplain = async () => {
    if (!dataset) return;
    setLoadingInsights(true);
    try {
      const res = await fetch("/api/ai-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          columns: dataset.columns,
          rows: dataset.rows.slice(0, 50),
          xAxis: widget.config.xAxis,
          yAxis: widget.config.yAxis,
          chartType: widget.config.chartType,
        }),
      });
      const data = await res.json();
      if (data.insights) updateWidgetInsights(widgetId, data.insights);
    } catch {
      // silently fail
    } finally {
      setLoadingInsights(false);
    }
  };

  return (
    <div
      ref={cardRef}
      className="h-full rounded-xl overflow-hidden flex flex-col"
      style={{
        background: "var(--glass-bg)",
        border: "1px solid var(--glass-border)",
        backdropFilter: "blur(12px)",
      }}
    >
      {/* Title bar */}
      <div
        className="drag-handle flex items-center gap-2 px-3 py-2 border-b group/bar"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <GripHorizontal size={14} className="text-[var(--text-muted)] shrink-0" />

        {/* Source type dot */}
        {sourceMeta && (
          <span
            title={`${sourceMeta.label} source`}
            className="w-2 h-2 rounded-full flex-none shrink-0"
            style={{ background: sourceMeta.color }}
          />
        )}

        <span className="text-sm font-medium text-[var(--text-primary)] truncate flex-1">
          {widget.config.title}
        </span>

        {/* Color scheme swatch — always visible */}
        <div className="flex gap-0.5 shrink-0">
          {schemeColors.map((c, i) => (
            <div
              key={i}
              className="w-2.5 h-2.5 rounded-sm cursor-pointer"
              style={{ background: c }}
              title={`Color scheme: ${widget.config.colorScheme}`}
              onClick={() => setConfigPanelWidgetId(widgetId)}
            />
          ))}
        </div>

        {/* ⋯ always visible; hides on hover to reveal full actions */}
        <button
          title="Actions"
          className="p-1 rounded text-[var(--text-muted)] group-hover/bar:hidden transition-colors"
        >
          <MoreHorizontal size={14} />
        </button>

        {/* Full action bar — revealed on hover */}
        <div className="hidden group-hover/bar:flex items-center gap-0.5">
          <ActionBtn title="Map columns" onClick={() => setMappingModalWidgetId(widgetId)}>
            <Columns size={13} />
            <span className="text-xs">Map Column</span>
          </ActionBtn>
          <ActionBtn title="Settings" onClick={() => setConfigPanelWidgetId(widgetId)}>
            <Settings size={13} />
          </ActionBtn>
          {dataset && (
            <ActionBtn
              title="AI Explain"
              onClick={handleExplain}
              disabled={loadingInsights}
            >
              {loadingInsights ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
            </ActionBtn>
          )}
          <ActionBtn title="Duplicate" onClick={() => duplicateWidget(widgetId)}>
            <Copy size={13} />
          </ActionBtn>
          <ActionBtn title="Export PNG" onClick={() => exportWidget(cardRef.current, widgetId)}>
            <Download size={13} />
          </ActionBtn>
          <ActionBtn title="Remove" onClick={() => removeWidget(widgetId)} danger>
            <X size={13} />
          </ActionBtn>
        </div>
      </div>

      {/* AI Insights panel */}
      {widget.insights && widget.insights.length > 0 && (
        <div
          className="px-3 py-2 border-b flex-none"
          style={{
            borderColor: "var(--border-subtle)",
            background: "rgba(168, 85, 247, 0.06)",
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 flex-1">
              {widget.insights.map((insight, i) => (
                <p key={i} className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  <span className="text-[var(--accent-purple)] mr-1">•</span>
                  {insight}
                </p>
              ))}
            </div>
            <button
              onClick={() => updateWidgetInsights(widgetId, null)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex-none mt-0.5"
              title="Dismiss"
            >
              <X size={11} />
            </button>
          </div>
        </div>
      )}

      {/* Chart area */}
      <div className="flex-1 min-h-0 p-2">
        <ChartRenderer
          dataset={dataset}
          config={widget.config}
          onMapAxes={() => setMappingModalWidgetId(widgetId)}
          onOpenSettings={() => setConfigPanelWidgetId(widgetId)}
        />
      </div>
    </div>
  );
}

function ActionBtn({
  children,
  title,
  onClick,
  danger,
  disabled,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`p-1 rounded transition-colors disabled:opacity-40 flex items-center gap-1 ${
        danger
          ? "text-red-400 hover:bg-red-500/20"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5"
      }`}
    >
      {children}
    </button>
  );
}
