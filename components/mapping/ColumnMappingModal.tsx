"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import { X, ChevronDown, Sparkles, Loader2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { ChartType } from "@/lib/types/widget";
import AxisSelector from "./AxisSelector";
import DataPreviewTable from "./DataPreviewTable";
import { GlassButton } from "@/components/ui/GlassButton";

type AxisConfig = {
  key: keyof import("@/lib/types/widget").WidgetConfig;
  label: string;
  acceptedTypes?: import("@/lib/types/dataset").ColumnType[];
  optional?: boolean;
};

const AXIS_CONFIGS: Record<ChartType, AxisConfig[]> = {
  bar: [
    { key: "xAxis", label: "X Axis (Category)" },
    { key: "yAxis", label: "Y Axis (Value)", acceptedTypes: ["number"] },
    { key: "groupBy", label: "Group By", optional: true },
  ],
  line: [
    { key: "xAxis", label: "X Axis" },
    { key: "yAxis", label: "Y Axis (Value)", acceptedTypes: ["number"] },
  ],
  area: [
    { key: "xAxis", label: "X Axis" },
    { key: "yAxis", label: "Y Axis (Value)", acceptedTypes: ["number"] },
  ],
  pie: [
    { key: "labelAxis", label: "Label" },
    { key: "valueAxis", label: "Value", acceptedTypes: ["number"] },
  ],
  donut: [
    { key: "labelAxis", label: "Label" },
    { key: "valueAxis", label: "Value", acceptedTypes: ["number"] },
  ],
  scatter: [
    { key: "xAxis", label: "X Axis", acceptedTypes: ["number"] },
    { key: "yAxis", label: "Y Axis", acceptedTypes: ["number"] },
    { key: "groupBy", label: "Color Group", optional: true },
  ],
  bubble: [
    { key: "labelAxis", label: "Label" },
    { key: "sizeAxis", label: "Size", acceptedTypes: ["number"] },
    { key: "groupBy", label: "Color Group", optional: true },
  ],
  heatmap: [
    { key: "xAxis", label: "X Axis" },
    { key: "yAxis", label: "Y Axis" },
    { key: "valueAxis", label: "Value", acceptedTypes: ["number"] },
  ],
  treemap: [
    { key: "labelAxis", label: "Label" },
    { key: "valueAxis", label: "Value", acceptedTypes: ["number"] },
  ],
};

export default function ColumnMappingModal() {
  const widgetId = useStore((s) => s.mappingModalWidgetId);
  const setWidgetId = useStore((s) => s.setMappingModalWidgetId);
  const widget = useStore((s) => (widgetId ? s.widgets[widgetId] : null));
  const datasets = useStore((s) => s.datasets);
  const updateWidgetConfig = useStore((s) => s.updateWidgetConfig);

  const [nlpPrompt, setNlpPrompt] = useState("");
  const [nlpLoading, setNlpLoading] = useState(false);
  const [nlpError, setNlpError] = useState<string | null>(null);

  const open = !!widgetId;

  if (!widget) return null;

  const { config } = widget;
  const dataset = config.datasetId ? datasets[config.datasetId] ?? null : null;
  const axisConfigs = AXIS_CONFIGS[config.chartType] ?? [];
  const datasetList = Object.values(datasets);

  const handleAutoConfig = async () => {
    if (!nlpPrompt.trim() || !dataset) return;
    setNlpLoading(true);
    setNlpError(null);
    try {
      const res = await fetch("/api/ai-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ columns: dataset.columns, prompt: nlpPrompt }),
      });
      if (!res.ok) {
        const err = await res.json();
        setNlpError(err.error ?? "AI configuration failed");
        return;
      }
      const result = await res.json();
      updateWidgetConfig(widget.id, {
        chartType: result.chartType ?? config.chartType,
        xAxis: result.xAxis ?? null,
        yAxis: result.yAxis ?? null,
        groupBy: result.groupBy ?? null,
        labelAxis: result.labelAxis ?? null,
        valueAxis: result.valueAxis ?? null,
        colorScheme: result.colorScheme ?? config.colorScheme,
        title: result.title || config.title,
      });
      setNlpPrompt("");
    } catch {
      setNlpError("Network error — check your connection");
    } finally {
      setNlpLoading(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && setWidgetId(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl"
          style={{ background: "var(--bg-secondary)", border: "1px solid var(--glass-border)" }}
        >
          <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
            <Dialog.Title className="text-lg font-semibold text-[var(--text-primary)]">
              Column Mapping — {config.title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors">
                <X size={16} />
              </button>
            </Dialog.Close>
          </div>

          <div className="overflow-y-auto p-6 space-y-5" style={{ maxHeight: "calc(85vh - 80px)" }}>

            {/* AI Natural Language section */}
            {dataset && (
              <div
                className="rounded-xl p-4 space-y-3"
                style={{ background: "rgba(168,85,247,0.06)", border: "1px solid rgba(168,85,247,0.15)" }}
              >
                <div className="flex items-center gap-2">
                  <Sparkles size={13} className="text-[var(--accent-purple)]" />
                  <p className="text-xs font-medium text-[var(--accent-purple)]">AI Auto-configure</p>
                </div>
                <div className="flex gap-2">
                  <input
                    className="flex-1 glass rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                    placeholder='e.g. "Show revenue by year as a line chart"'
                    value={nlpPrompt}
                    onChange={(e) => setNlpPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAutoConfig()}
                  />
                  <GlassButton
                    size="sm"
                    onClick={handleAutoConfig}
                    disabled={nlpLoading || !nlpPrompt.trim()}
                    style={{ background: "rgba(168,85,247,0.2)", borderColor: "rgba(168,85,247,0.3)", color: "var(--accent-purple)" }}
                  >
                    {nlpLoading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                    Configure
                  </GlassButton>
                </div>
                {nlpError && (
                  <p className="text-xs text-red-400">{nlpError}</p>
                )}
              </div>
            )}

            {/* Dataset selector */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Dataset</label>
              <Select.Root
                value={config.datasetId ?? "__none__"}
                onValueChange={(v) => updateWidgetConfig(widget.id, { datasetId: v === "__none__" ? null : v })}
              >
                <Select.Trigger className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm glass text-[var(--text-primary)] focus:outline-none">
                  <Select.Value placeholder="Select a dataset..." />
                  <Select.Icon><ChevronDown size={14} className="text-[var(--text-secondary)]" /></Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className="z-[9999] rounded-xl overflow-hidden shadow-xl" style={{ background: "var(--bg-secondary)", border: "1px solid var(--glass-border)" }} position="popper" sideOffset={4}>
                    <Select.Viewport className="p-1">
                      {datasetList.length === 0 ? (
                        <div className="px-3 py-2 text-xs text-[var(--text-muted)]">No datasets yet — import data first</div>
                      ) : (
                        datasetList.map((ds) => (
                          <Select.Item key={ds.id} value={ds.id} className="px-3 py-2 text-sm rounded-lg text-[var(--text-primary)] hover:bg-white/5 cursor-pointer outline-none data-[highlighted]:bg-white/8 transition-colors">
                            <Select.ItemText>
                              {ds.name}
                              <span className="ml-2 text-[var(--text-muted)] text-xs">({ds.rows.length} rows)</span>
                            </Select.ItemText>
                          </Select.Item>
                        ))
                      )}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
            </div>

            {/* Axis selectors */}
            {dataset && (
              <div className="space-y-3">
                <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Axis Mapping</p>
                {axisConfigs.map((axCfg) => (
                  <AxisSelector
                    key={axCfg.key as string}
                    label={axCfg.label}
                    columns={dataset.columns}
                    value={(config[axCfg.key] as string | null)}
                    onChange={(v) => updateWidgetConfig(widget.id, { [axCfg.key]: v })}
                    acceptedTypes={axCfg.acceptedTypes}
                    optional={axCfg.optional}
                  />
                ))}
              </div>
            )}

            {/* Data preview */}
            {dataset && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Data Preview</p>
                <DataPreviewTable dataset={dataset} maxRows={6} />
              </div>
            )}

            {!dataset && datasetList.length > 0 && (
              <p className="text-sm text-[var(--text-secondary)]">Select a dataset above to configure axes.</p>
            )}

            {datasetList.length === 0 && (
              <div className="text-center py-6 space-y-2">
                <p className="text-sm text-[var(--text-secondary)]">No datasets imported yet.</p>
                <GlassButton onClick={() => { setWidgetId(null); useStore.getState().setImportModalOpen(true); }}>
                  Import Data
                </GlassButton>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
