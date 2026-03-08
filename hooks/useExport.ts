"use client";

import { useCallback } from "react";
import { useStore } from "../lib/store";
import { exportWidgetAsPng, exportDashboardAsPng } from "../lib/charts/export";

export function useExport() {
  const setIsExporting = useStore((s) => s.setIsExporting);

  const exportWidget = useCallback(
    async (element: HTMLElement | null, widgetId: string) => {
      if (!element) return;
      setIsExporting(true);
      try {
        await exportWidgetAsPng(element, `widget-${widgetId}.png`);
      } finally {
        setIsExporting(false);
      }
    },
    [setIsExporting]
  );

  const exportDashboard = useCallback(
    async (element: HTMLElement | null) => {
      if (!element) return;
      setIsExporting(true);
      try {
        await exportDashboardAsPng(element, "triangle-dashboard.png");
      } finally {
        setIsExporting(false);
      }
    },
    [setIsExporting]
  );

  return { exportWidget, exportDashboard };
}
