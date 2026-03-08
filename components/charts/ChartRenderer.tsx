"use client";

import dynamic from "next/dynamic";
import type { WidgetConfig } from "@/lib/types/widget";
import type { DataSet } from "@/lib/types/dataset";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const BarChart = dynamic(() => import("./BarChart"), { ssr: false, loading: () => <ChartLoader /> });
const LineChart = dynamic(() => import("./LineChart"), { ssr: false, loading: () => <ChartLoader /> });
const PieChart = dynamic(() => import("./PieChart"), { ssr: false, loading: () => <ChartLoader /> });
const AreaChart = dynamic(() => import("./AreaChart"), { ssr: false, loading: () => <ChartLoader /> });
const ScatterChart = dynamic(() => import("./ScatterChart"), { ssr: false, loading: () => <ChartLoader /> });
const BubbleChart = dynamic(() => import("./BubbleChart"), { ssr: false, loading: () => <ChartLoader /> });
const HeatmapChart = dynamic(() => import("./HeatmapChart"), { ssr: false, loading: () => <ChartLoader /> });
const TreemapChart = dynamic(() => import("./TreemapChart"), { ssr: false, loading: () => <ChartLoader /> });

function ChartLoader() {
  return (
    <div className="flex items-center justify-center w-full h-full">
      <LoadingSpinner />
    </div>
  );
}

interface Props {
  dataset: DataSet | null;
  config: WidgetConfig;
  onMapAxes?: () => void;
  onOpenSettings?: () => void;
}

export default function ChartRenderer({ dataset, config, onMapAxes, onOpenSettings }: Props) {
  if (!dataset) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full gap-4 px-4">
        <StepIndicator
          steps={[
            { num: 1, label: "Import Data", done: false, active: true },
            { num: 2, label: "Map Axes", done: false },
            { num: 3, label: "Style", done: false },
          ]}
        />
        <p className="text-xs text-[var(--text-muted)]">Import data from the toolbar to get started</p>
      </div>
    );
  }

  const hasAxes = config.xAxis || config.yAxis || config.labelAxis || config.valueAxis;
  if (!hasAxes) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full gap-4 px-4">
        <StepIndicator
          steps={[
            { num: 1, label: "Data", done: true },
            { num: 2, label: "Map Axes", done: false, active: true, onClick: onMapAxes },
            { num: 3, label: "Style", done: false, onClick: onOpenSettings },
          ]}
        />
        <p className="text-xs text-[var(--text-muted)]">
          Click{" "}
          <button
            onClick={onMapAxes}
            className="underline text-[var(--accent-cyan)] hover:opacity-80 transition-opacity"
          >
            ② Map Axes
          </button>{" "}
          to configure your chart
        </p>
      </div>
    );
  }

  const props = { dataset, config };

  switch (config.chartType) {
    case "bar": return <BarChart {...props} />;
    case "line": return <LineChart {...props} />;
    case "pie": return <PieChart {...props} />;
    case "donut": return <PieChart {...props} />;
    case "area": return <AreaChart {...props} />;
    case "scatter": return <ScatterChart {...props} />;
    case "bubble": return <BubbleChart {...props} />;
    case "heatmap": return <HeatmapChart {...props} />;
    case "treemap": return <TreemapChart {...props} />;
    default: return <div className="p-4 text-[var(--text-muted)]">Unknown chart type</div>;
  }
}

function StepIndicator({
  steps,
}: {
  steps: { num: number; label: string; done?: boolean; active?: boolean; onClick?: () => void }[];
}) {
  return (
    <div className="flex items-center gap-2">
      {steps.map((step, i) => (
        <div key={step.num} className="flex items-center gap-2">
          <button
            onClick={step.onClick}
            disabled={!step.onClick}
            className={[
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
              step.done
                ? "text-[var(--accent-cyan)] border border-[var(--accent-cyan)]/30 bg-[var(--accent-cyan-dim)]"
                : step.active
                ? "text-[var(--text-primary)] border border-white/20 bg-white/8 cursor-pointer hover:border-[var(--accent-cyan)]/40 hover:text-[var(--accent-cyan)]"
                : "text-[var(--text-muted)] border border-white/8 bg-white/3 cursor-pointer hover:text-[var(--text-secondary)]",
            ].join(" ")}
          >
            <span
              className={[
                "w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold",
                step.done
                  ? "bg-[var(--accent-cyan)] text-black"
                  : step.active
                  ? "bg-white/20 text-[var(--text-primary)]"
                  : "bg-white/8 text-[var(--text-muted)]",
              ].join(" ")}
            >
              {step.done ? "✓" : step.num}
            </span>
            {step.label}
          </button>
          {i < steps.length - 1 && (
            <span className="text-[var(--text-muted)] text-xs">→</span>
          )}
        </div>
      ))}
    </div>
  );
}
