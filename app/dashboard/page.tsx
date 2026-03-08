"use client";

import { useRef, useEffect, useState } from "react";
import DashboardToolbar from "@/components/dashboard/DashboardToolbar";
import DashboardCanvas from "@/components/dashboard/DashboardCanvas";
import ImportModal from "@/components/import/ImportModal";
import ColumnMappingModal from "@/components/mapping/ColumnMappingModal";
import ChartConfigPanel from "@/components/config/ChartConfigPanel";
import DataSourcePanel from "@/components/datasources/DataSourcePanel";
import DataSourcePreviewModal from "@/components/datasources/DataSourcePreviewModal";
import { useStore } from "@/lib/store";
import { readShareHash } from "@/lib/utils/shareUrl";
import { X } from "lucide-react";

export default function DashboardPage() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [sharedLoaded, setSharedLoaded] = useState(false);

  useEffect(() => {
    const state = readShareHash();
    if (state) {
      useStore.setState(state);
      // Clear the hash without triggering a navigation
      window.history.replaceState(null, "", window.location.pathname);
      setSharedLoaded(true);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg-primary)" }}>
      <DashboardToolbar canvasRef={canvasRef} />

      {/* Shared dashboard banner */}
      {sharedLoaded && (
        <div
          className="flex items-center gap-3 px-4 py-2 text-xs border-b flex-none"
          style={{ background: "rgba(0,212,255,0.08)", borderColor: "rgba(0,212,255,0.2)" }}
        >
          <span className="text-[var(--accent-cyan)] font-medium">Shared dashboard loaded</span>
          <span className="text-[var(--text-muted)]">— data sources need to be re-imported for charts to render</span>
          <button
            onClick={() => setSharedLoaded(false)}
            className="ml-auto text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X size={13} />
          </button>
        </div>
      )}

      <div className="flex flex-1 relative overflow-hidden">
        <DataSourcePanel />
        <DashboardCanvas canvasRef={canvasRef} />
        <ChartConfigPanel />
      </div>

      {/* Modals */}
      <ImportModal />
      <ColumnMappingModal />
      <DataSourcePreviewModal />

      {/* Global tooltip */}
      <div
        id="chart-tooltip"
        className="fixed pointer-events-none z-[9999] px-2 py-1 rounded text-xs text-white"
        style={{ opacity: 0, background: "rgba(10,10,15,0.9)", border: "1px solid rgba(255,255,255,0.1)", transition: "opacity 0.1s" }}
      />
    </div>
  );
}
