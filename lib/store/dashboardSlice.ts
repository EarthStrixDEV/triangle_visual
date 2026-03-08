import type { Widget, WidgetConfig, ChartType } from "../types/widget";
import type { LayoutItem } from "../types/layout";
import { defaultWidgetConfig } from "../types/widget";

export interface DashboardSlice {
  widgets: Record<string, Widget>;
  layouts: LayoutItem[];
  addWidget: (chartType: ChartType) => string;
  removeWidget: (id: string) => void;
  updateWidgetConfig: (id: string, config: Partial<WidgetConfig>) => void;
  updateWidgetInsights: (id: string, insights: string[] | null) => void;
  updateLayouts: (layouts: LayoutItem[]) => void;
  duplicateWidget: (id: string) => string;
}

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID().slice(0, 8);
  }
  return Math.random().toString(36).slice(2, 10);
}

export const createDashboardSlice = (
  set: (fn: (state: DashboardSlice) => void) => void,
  get: () => DashboardSlice
): DashboardSlice => ({
  widgets: {},
  layouts: [],

  addWidget: (chartType) => {
    const id = makeId();
    set((state) => {
      state.widgets[id] = {
        id,
        config: defaultWidgetConfig(chartType),
        createdAt: Date.now(),
      };
      const existingCount = state.layouts.length;
      state.layouts.push({
        i: id,
        x: (existingCount * 8) % 24,
        y: Infinity,
        w: 8,
        h: 8,
        minW: 4,
        minH: 5,
      });
    });
    return id;
  },

  removeWidget: (id) =>
    set((state) => {
      delete state.widgets[id];
      state.layouts = state.layouts.filter((l) => l.i !== id);
    }),

  updateWidgetConfig: (id, config) =>
    set((state) => {
      if (state.widgets[id]) {
        Object.assign(state.widgets[id].config, config);
      }
    }),

  updateWidgetInsights: (id, insights) =>
    set((state) => {
      if (state.widgets[id]) {
        state.widgets[id].insights = insights ?? undefined;
      }
    }),

  updateLayouts: (layouts) =>
    set((state) => {
      state.layouts = layouts;
    }),

  duplicateWidget: (id) => {
    const newId = makeId();
    set((state) => {
      const src = state.widgets[id];
      if (!src) return;
      state.widgets[newId] = {
        id: newId,
        config: { ...src.config },
        createdAt: Date.now(),
      };
      const srcLayout = state.layouts.find((l) => l.i === id);
      state.layouts.push({
        i: newId,
        x: srcLayout ? (srcLayout.x + srcLayout.w) % 24 : 0,
        y: Infinity,
        w: srcLayout?.w ?? 8,
        h: srcLayout?.h ?? 8,
        minW: 4,
        minH: 5,
      });
    });
    return newId;
  },
});
