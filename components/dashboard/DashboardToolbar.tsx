"use client";

import { useState } from "react";
import { Upload, Download, Triangle, Database, Plus, Share2, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { GlassButton } from "@/components/ui/GlassButton";
import { useExport } from "@/hooks/useExport";
import { cn } from "@/lib/utils/cn";
import { writeShareHash } from "@/lib/utils/shareUrl";
import AddChartModal from "./AddChartModal";
import type { ChartType } from "@/lib/types/widget";

interface Props {
  canvasRef?: React.RefObject<HTMLDivElement | null>;
}

export default function DashboardToolbar({ canvasRef }: Props) {
  const setImportModalOpen = useStore((s) => s.setImportModalOpen);
  const addWidget = useStore((s) => s.addWidget);
  const { exportDashboard } = useExport();
  const dataSourcePanelOpen = useStore((s) => s.dataSourcePanelOpen);
  const setDataSourcePanelOpen = useStore((s) => s.setDataSourcePanelOpen);
  const datasets = useStore((s) => s.datasets);
  const widgets = useStore((s) => s.widgets);
  const layouts = useStore((s) => s.layouts);
  const datasetCount = Object.keys(datasets).length;

  const [addChartOpen, setAddChartOpen] = useState(false);
  const [shared, setShared] = useState(false);

  const handleAddChart = (type: ChartType) => {
    addWidget(type);
  };

  const handleShare = () => {
    writeShareHash({ widgets, layouts });
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  return (
    <>
      <div
        className="flex items-center gap-3 px-4 py-3 border-b sticky top-0 z-40 flex-none"
        style={{
          background: "rgba(10, 10, 15, 0.85)",
          borderColor: "var(--border-subtle)",
          backdropFilter: "blur(16px)",
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 mr-2">
          <Triangle size={18} className="text-[var(--accent-cyan)]" fill="currentColor" />
          <span className="font-bold text-sm tracking-wide text-[var(--text-primary)]">
            Triangle Visual
          </span>
        </div>

        <div className="w-px h-5 bg-white/10" />

        {/* Data Sources toggle */}
        <GlassButton
          size="sm"
          onClick={() => setDataSourcePanelOpen(!dataSourcePanelOpen)}
          className={cn(
            dataSourcePanelOpen && "ring-1 ring-[var(--accent-cyan)] text-[var(--accent-cyan)]"
          )}
        >
          <Database size={14} />
          <span className="hidden sm:inline">Sources</span>
          {datasetCount > 0 && (
            <span
              className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold leading-none"
              style={{ background: "var(--accent-cyan)", color: "#000" }}
            >
              {datasetCount}
            </span>
          )}
        </GlassButton>

        {/* Import */}
        <GlassButton variant="accent" size="sm" onClick={() => setImportModalOpen(true)}>
          <Upload size={14} />
          Import Data
        </GlassButton>

        <div className="w-px h-5 bg-white/10" />

        {/* Add Chart */}
        <GlassButton size="sm" onClick={() => setAddChartOpen(true)}>
          <Plus size={14} />
          <span className="hidden sm:inline">Add Chart</span>
        </GlassButton>

        <div className="flex-1" />

        {/* Share */}
        <GlassButton size="sm" onClick={handleShare} title="Copy shareable URL">
          {shared ? <Check size={14} className="text-[var(--accent-cyan)]" /> : <Share2 size={14} />}
          <span className="hidden md:inline">{shared ? "Copied!" : "Share"}</span>
        </GlassButton>

        {/* Export */}
        <GlassButton
          size="sm"
          onClick={() => exportDashboard(canvasRef?.current ?? null)}
          title="Export dashboard as PNG"
        >
          <Download size={14} />
          <span className="hidden md:inline">Export</span>
        </GlassButton>
      </div>

      <AddChartModal
        open={addChartOpen}
        onClose={() => setAddChartOpen(false)}
        onAdd={handleAddChart}
      />
    </>
  );
}
