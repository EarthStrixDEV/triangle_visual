# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (Turbopack, localhost:3000)
npm run build    # Production build
npm run lint     # ESLint check
```

No test suite is configured.

## Architecture Overview

Triangle Visual is a single-page dashboard app. The root redirects to `/dashboard`, which is the only real route.

### Data Flow

The app has two separate concerns that must both be set up for a chart to render:

1. **Datasets** (`state.datasets`) — raw parsed data, stored in memory only (not persisted). Created by importing data via `ImportModal`.
2. **Widgets** (`state.widgets` + `state.layouts`) — chart configurations, persisted to `localStorage`. Created by clicking chart type buttons in the toolbar.

A widget renders a chart only when `widget.config.datasetId` points to a loaded dataset AND axes are configured (`xAxis`/`yAxis`/etc). `ChartRenderer` handles the empty/unconfigured states.

### Store Structure

Single Zustand store (`lib/store/index.ts`) with three slices combined via Immer + persist:

- `dataSlice` — `datasets: Record<string, DataSet>`, not persisted
- `dashboardSlice` — `widgets`, `layouts`, persisted
- `uiSlice` — modal open states (`importModalOpen`, `configPanelWidgetId`, `mappingModalWidgetId`), not persisted

The `partialize` option in the store only persists `widgets` and `layouts`.

### D3 Charts

All charts in `components/charts/` follow the same pattern:
- Accept `{ dataset: DataSet, config: WidgetConfig }` props
- Use `useChartDimensions` hook (ResizeObserver-based) for responsive sizing
- Use `useRef` + `useEffect` — D3 owns and mutates the SVG DOM directly
- All are loaded via `next/dynamic` with `ssr: false` in `ChartRenderer`

### Key Constraints

- **COEP/COOP headers** are required for sql.js WASM (set in `next.config.ts`). Do not remove them.
- **sql.js WASM** is served from `public/sql-wasm.wasm` with `locateFile: () => "/sql-wasm.wasm"`.
- **react-grid-layout v2** API: use `useContainerWidth()` (no `WidthProvider`), `dragConfig={{ handle: ".drag-handle" }}`, `resizeConfig={{ handles: ["se"] }}`. The `drag-handle` CSS class on the widget title bar enables drag.
- **Tailwind CSS 4** — use `@tailwindcss/postcss`, not the old `tailwindcss` PostCSS plugin.
- **Google Sheets** fetching goes through `/api/proxy-csv` server route to bypass CORS.
- Widget action buttons (settings, map columns, etc.) are hidden by default and revealed via the `.group`/`group-hover:opacity-100` pattern on the parent `<div key={id} className="group">` in `DashboardCanvas`.

### Component Responsibilities

- `DashboardToolbar` — Import button (opens modal), chart-type quick-add buttons, export
- `ImportModal` — 4-tab import UI; on submit calls `addDataset` + `addWidget` + `updateWidgetConfig` to wire dataset to a new widget automatically
- `WidgetCard` — renders title bar with drag handle and action buttons; resolves `datasetId → DataSet` from store; passes to `ChartRenderer`
- `ChartRenderer` — switches on `config.chartType`; shows placeholder if no dataset or no axes configured
- `ColumnMappingModal` / `ChartConfigPanel` — opened via `mappingModalWidgetId` / `configPanelWidgetId` UI state
