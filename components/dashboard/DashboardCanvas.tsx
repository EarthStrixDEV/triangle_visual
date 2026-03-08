"use client";

import { useCallback } from "react";
import { Responsive, useContainerWidth } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { Filter, X, Upload, Columns, ImageDown } from "lucide-react";
import { useStore } from "@/lib/store";
import WidgetCard from "./WidgetCard";
import type { LayoutItem } from "@/lib/types/layout";
import { SOURCE_TYPE_META } from "@/lib/utils/sourceTypes";
import { GlassButton } from "@/components/ui/GlassButton";

interface Props {
  canvasRef?: React.RefObject<HTMLDivElement | null>;
}

export default function DashboardCanvas({ canvasRef }: Props) {
  const widgets = useStore((s) => s.widgets);
  const layouts = useStore((s) => s.layouts);
  const datasets = useStore((s) => s.datasets);
  const updateLayouts = useStore((s) => s.updateLayouts);
  const activeDatasetFilter = useStore((s) => s.activeDatasetFilter);
  const setActiveDatasetFilter = useStore((s) => s.setActiveDatasetFilter);
  const setImportModalOpen = useStore((s) => s.setImportModalOpen);

  const { width, containerRef } = useContainerWidth();

  const allWidgetIds = Object.keys(widgets);

  const visibleWidgetIds = activeDatasetFilter
    ? allWidgetIds.filter((id) => widgets[id]?.config.datasetId === activeDatasetFilter)
    : allWidgetIds;

  const handleLayoutChange = useCallback(
    (layout: readonly LayoutItem[]) => {
      updateLayouts([...layout]);
    },
    [updateLayouts]
  );

  const assignRef = useCallback(
    (el: HTMLDivElement | null) => {
      (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
      if (canvasRef) {
        (canvasRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
      }
    },
    [containerRef, canvasRef]
  );

  const activeDataset = activeDatasetFilter ? (datasets[activeDatasetFilter] ?? null) : null;
  const activeMeta = activeDataset ? SOURCE_TYPE_META[activeDataset.source.kind] : null;

  // Empty canvas — 3-step onboarding
  if (allWidgetIds.length === 0) {
    return (
      <div
        ref={assignRef}
        className="flex-1 flex items-center justify-center"
        style={{ minHeight: "calc(100vh - 64px)" }}
      >
        <div className="text-center space-y-10 max-w-lg px-8">
          <div>
            <div className="text-7xl opacity-10 select-none mb-4">◈</div>
            <h2 className="text-xl font-semibold text-[var(--text-secondary)]">Your canvas is empty</h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">Follow the steps below to build your first dashboard</p>
          </div>

          <div className="flex items-start gap-4">
            {[
              {
                num: "1",
                icon: <Upload size={20} />,
                label: "Import Data",
                desc: "Load CSV, Excel, SQL, Google Sheets, or a JSON API",
                action: () => setImportModalOpen(true),
                color: "var(--accent-cyan)",
              },
              {
                num: "2",
                icon: <Columns size={20} />,
                label: "Map Axes",
                desc: "Connect your columns to X & Y axes on each chart",
                color: "var(--accent-purple)",
              },
              {
                num: "3",
                icon: <ImageDown size={20} />,
                label: "Export",
                desc: "Download your dashboard as a high-res PNG",
                color: "#22c55e",
              },
            ].map((step, i) => (
              <div key={step.num} className="flex flex-col items-center gap-3 flex-1">
                {/* Arrow between steps */}
                {i > 0 && (
                  <div className="absolute" style={{ display: "none" }} />
                )}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ background: `${step.color}20`, color: step.color, border: `1px solid ${step.color}30` }}
                >
                  {step.icon}
                </div>
                <div>
                  <div className="flex items-center gap-1.5 justify-center mb-1">
                    <span
                      className="w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold"
                      style={{ background: step.color, color: "#000" }}
                    >
                      {step.num}
                    </span>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{step.label}</p>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-snug">{step.desc}</p>
                </div>
                {step.action && (
                  <GlassButton size="sm" variant="accent" onClick={step.action}>
                    {step.icon}
                    {step.label}
                  </GlassButton>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Filter active but no matching widgets
  if (activeDatasetFilter && visibleWidgetIds.length === 0) {
    return (
      <div className="flex-1 flex flex-col">
        {activeDataset && activeMeta && (
          <FilterBanner
            name={activeDataset.name}
            color={activeMeta.color}
            count={0}
            total={allWidgetIds.length}
            onClear={() => setActiveDatasetFilter(null)}
          />
        )}
        <div ref={assignRef} className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="text-6xl opacity-10 select-none">◈</div>
            <p className="text-sm text-[var(--text-secondary)]">No charts use this data source</p>
            <p className="text-xs text-[var(--text-muted)]">Add a chart from the toolbar, then map it to this dataset</p>
          </div>
        </div>
      </div>
    );
  }

  const lgLayouts: LayoutItem[] =
    layouts.length > 0
      ? layouts.filter((l) => visibleWidgetIds.includes(l.i))
      : visibleWidgetIds.map((id, i) => ({
          i: id,
          x: (i * 8) % 24,
          y: Math.floor(i / 3) * 8,
          w: 8,
          h: 8,
          minW: 4,
          minH: 5,
        }));

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {activeDataset && activeMeta && (
        <FilterBanner
          name={activeDataset.name}
          color={activeMeta.color}
          count={visibleWidgetIds.length}
          total={allWidgetIds.length}
          onClear={() => setActiveDatasetFilter(null)}
        />
      )}

      <div ref={assignRef} className="flex-1 p-4 overflow-auto">
        <Responsive
          width={width}
          className="layout"
          layouts={{ lg: lgLayouts, md: lgLayouts, sm: lgLayouts }}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 24, md: 20, sm: 12, xs: 8, xxs: 4 }}
          rowHeight={40}
          dragConfig={{ enabled: true, bounded: false, handle: ".drag-handle", threshold: 3 }}
          resizeConfig={{ enabled: true, handles: ["se"] }}
          onLayoutChange={handleLayoutChange}
          margin={[12, 12]}
          containerPadding={[0, 0]}
        >
          {visibleWidgetIds.map((id) => (
            <div key={id} className="group">
              <WidgetCard widgetId={id} />
            </div>
          ))}
        </Responsive>
      </div>
    </div>
  );
}

function FilterBanner({
  name, color, count, total, onClear,
}: {
  name: string; color: string; count: number; total: number; onClear: () => void;
}) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-2 border-b text-xs flex-none"
      style={{ background: `${color}10`, borderColor: `${color}25` }}
    >
      <Filter size={12} style={{ color }} className="flex-none" />
      <span className="text-[var(--text-secondary)]">
        Filtering by{" "}
        <span className="font-semibold" style={{ color }}>{name}</span>
        {" · "}
        <span className="text-[var(--text-muted)]">{count} of {total} chart{total !== 1 ? "s" : ""}</span>
      </span>
      <button
        onClick={onClear}
        className="ml-auto flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
      >
        <X size={11} />
        Show all
      </button>
    </div>
  );
}
