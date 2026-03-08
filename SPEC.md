# Triangle Visual — Feature Specification

## Application Overview

**Triangle Visual** is a browser-based, no-backend data visualization dashboard built for analysts and developers who need to turn raw data into shareable charts without leaving the browser.

The application follows a three-step workflow: **import** data from a source, **configure** one or more chart widgets on a free-form canvas, and **export** the result as a PNG image. Everything runs client-side — there is no server storing user data, no account required, and no upload limit.

Users can bring in data from five source types (CSV files, Excel workbooks, SQLite databases, Google Sheets, and JSON APIs), mix multiple datasets on the same canvas, and build dashboards with up to nine chart types. Each chart is independently configurable: axis mapping, color scheme, display toggles, and chart-specific options are all set per widget. The Data Source panel lets users manage all loaded datasets in one place, grouped by type, and filter the canvas to show only the charts connected to a particular source.

Widget layouts and configurations survive page reloads via localStorage. Raw row data does not — datasets must be re-imported each session, keeping the stored footprint small.

---

## 1. Data Import

Accessed via the **Import Data** button in the toolbar. A modal dialog with four source tabs.

### 1.1 File Upload (CSV / Excel)

- Accepts `.csv`, `.xlsx`, and `.xls` files via drag-and-drop or click-to-browse.
- CSV is parsed with PapaParse (auto-detect delimiter, header row).
- Excel is parsed with SheetJS, reading the first sheet by default.
- Column types are inferred per-column from sampled values: `number`, `string`, `date`, `boolean`.
- A preview table (up to 8 rows) is shown before committing.
- Clicking **Add Dataset** stores the dataset and automatically creates a Bar chart widget linked to it.

### 1.2 SQL Editor

- Optional: drop a `.db` / `.sqlite` / `.sqlite3` file to load an existing database.
- Without a file, a fresh in-memory SQLite database is created (sql.js WASM).
- A monospace textarea accepts any SQL — `CREATE`, `INSERT`, `SELECT`, etc.
- **Run** executes the query; the last `SELECT` result becomes the preview dataset.
- Errors are displayed inline in monospace red text.
- Preview table shown before committing (up to 8 rows).

### 1.3 Google Sheets

- User pastes a Google Sheets share URL (must be shared as "anyone with link").
- A server-side proxy route (`/api/proxy-csv`) fetches the CSV export to bypass CORS.
- Parsed identically to CSV after fetch.
- Preview table shown before committing.

### 1.4 JSON URL

- User provides a URL to a JSON endpoint.
- Optional **Array path** field (dot notation, e.g. `data.items`) navigates into nested JSON to find the array of records.
- Fetches directly from the browser; the target URL must allow CORS.
- Preview table shown before committing.

### 1.5 Post-Import Behaviour

After any successful import:
1. Dataset is added to the in-memory store.
2. A Bar chart widget is automatically created and linked to the new dataset.
3. The import modal closes.
4. The widget appears on the canvas with the dataset title as its name, but axes are not pre-mapped (user must open Column Mapping to configure them).

---

## 2. Data Source Manager

Accessed via the **Sources** button in the toolbar. A collapsible left sidebar panel.

### 2.1 Panel

- Toggles open/closed. The toolbar button shows a count badge of loaded datasets when closed.
- Displays all in-memory datasets grouped by source type in this order:
  1. CSV Files (cyan `#00d4ff`)
  2. Excel Files (green `#22c55e`)
  3. SQL Queries (purple `#a855f7`)
  4. Google Sheets (amber `#f59e0b`)
  5. JSON URLs (blue `#3b82f6`)
- Each group header shows its item count and is independently collapsible.
- Groups with zero datasets are hidden entirely.

### 2.2 Dataset Items

Each item displays:
- A color dot matching its source type.
- Dataset name (truncated if long).
- Row count, column count, and how many chart widgets reference it.

On hover, two action icons appear:
- **Eye** — opens the Dataset Preview Modal.
- **Trash** — removes the dataset from the store immediately. Any widgets that referenced it fall back to "No data connected" state.

### 2.3 Canvas Filtering

- Clicking a dataset item sets it as the **active filter**.
- The canvas then shows only widgets whose `datasetId` matches the selected dataset.
- A colored banner appears above the canvas identifying the active filter and showing "X of Y charts".
- Clicking a filtered dataset item again, clicking "Show all" in the banner, or clicking "Clear" in the panel footer removes the filter.
- If a dataset is active but no widgets reference it, the canvas shows an empty state with guidance.

### 2.4 Dataset Preview Modal

Opened from the Eye action. Shows:
- Dataset name, source type, and source detail (filename, URL, or SQL query).
- Stats row: total rows, columns, source type label.
- **Schema** — all columns listed as pills with color-coded type badges (`number` → cyan, `date` → purple, `string`/`boolean` → default).
- Full scrollable data preview table (up to 100 rows).

---

## 3. Dashboard Canvas

The main workspace occupying the remainder of the viewport after the toolbar and any open sidebars.

### 3.1 Grid Layout

- Powered by react-grid-layout v2 (`Responsive` component).
- 24-column grid at `lg` breakpoint (≥1200 px); scales down at `md`, `sm`, `xs`, `xxs`.
- Row height: 40 px. Default widget size: 8 × 8 grid units.
- Widgets can be **dragged** by their title bar (`.drag-handle` class) and **resized** from the bottom-right handle.
- Layout changes are persisted to localStorage immediately.

### 3.2 Empty State

When no widgets exist, the canvas shows a centered placeholder with instruction text.

### 3.3 Filter Banner

When canvas filtering is active (see §2.3), a tinted banner spanning the full canvas width appears above the grid identifying the filtered dataset, count, and a "Show all" clear button.

---

## 4. Widget Cards

Each chart lives in a Widget Card rendered inside the grid.

### 4.1 Title Bar

- Grip icon (drag handle) on the left.
- Colored dot indicating the source type of the connected dataset (hidden if no dataset is linked).
- Chart title (editable via Chart Settings panel).
- Action buttons (visible on card hover):
  - **Columns** — opens Column Mapping modal.
  - **Settings** — opens Chart Settings panel.
  - **Duplicate** — clones the widget with the same config and a new layout position.
  - **Export PNG** — exports this individual card as a PNG (2× scale).
  - **Remove** — deletes the widget and its layout entry.

### 4.2 Chart Area

Renders the chart for the widget's `chartType` using the connected dataset and axis config. Three possible states:
1. **No data connected** — dataset is null; shows placeholder with instruction to map data.
2. **Axes not configured** — dataset is present but no axes are mapped; shows placeholder.
3. **Chart rendered** — full D3 chart.

---

## 5. Column Mapping

Opened via the Columns icon on a Widget Card. A modal dialog.

- **Dataset selector** — dropdown of all in-memory datasets. Changing selection updates `datasetId` on the widget config and clears all axis mappings.
- **Axis mapping** — fields shown depend on chart type:

| Chart type | Axis fields |
|---|---|
| Bar, Line, Area | X Axis, Y Axis (number), Group By (optional) |
| Pie, Donut | Label, Value (number) |
| Scatter | X Axis (number), Y Axis (number), Color Group (optional) |
| Bubble | Label, Size (number), Color Group (optional) |
| Heatmap | X Axis, Y Axis, Value (number) |
| Treemap | Label, Value (number) |

- Each axis selector is a dropdown filtered to compatible column types where specified.
- A data preview table (up to 6 rows) is shown below the axis controls.
- All changes apply to the widget immediately (no confirm button).

---

## 6. Chart Types

All charts are D3-based, client-side only (SSR disabled), and fully responsive via ResizeObserver. All charts support interactive hover tooltips via a shared `#chart-tooltip` DOM element.

### 6.1 Bar Chart

- Vertical (default) or horizontal orientation.
- Grouped or stacked mode (`barGrouping`).
- Each bar colored by X-axis category using the active color scheme.
- Animated entrance (bars grow from baseline, 600 ms ease-out).
- Optional grid lines.
- Axis labels rotated −30° on vertical mode when long.

### 6.2 Line Chart

- Single line from ordered X values.
- Interpolation: `linear`, `monotone` (default), or `step`.
- Animated path drawing (stroke-dashoffset technique, 800 ms).
- Dots at each data point; highlighted on hover.
- Optional grid lines.

### 6.3 Area Chart

- Filled area chart; optionally stacked (`areaStacked`).
- Same interpolation options as Line.
- Semi-transparent fill (opacity 0.3) with a solid stroke line.

### 6.4 Pie / Donut Chart

- Shared component; Donut mode adds a configurable centre hole (0–90%, default 60%).
- Arc labels drawn outside with polyline connectors when `showLabels` is enabled.
- Animated arc expansion (800 ms).
- Hover expands arc outward with a stroke highlight.

### 6.5 Scatter Chart

- Both axes must be numeric.
- Optional `groupBy` column for color differentiation.
- Dots animated from radius 0 to 5 with staggered delay.
- **Pan and zoom** via D3 zoom (scroll to zoom, drag to pan); scale extent 0.5×–10×.

### 6.6 Bubble Chart

- Circle packing layout (D3 `pack`).
- Circle size mapped to a numeric `sizeAxis` column.
- Optional `groupBy` for color.
- Labels rendered inside circles larger than a threshold.

### 6.7 Heatmap Chart

- Two categorical axes (X, Y) and a numeric value column.
- Cell color mapped through a sequential scale (darkest = highest).
- Cell dimensions computed from bounded dimensions divided by unique axis values.
- Value labels inside cells when `showLabels` is enabled.

### 6.8 Treemap Chart

- D3 treemap with `squarify` tiling.
- Area of each rect proportional to `valueAxis`.
- Labels (name + value) rendered inside rects; hidden if rect is too small.
- Animated opacity entrance.

---

## 7. Color Schemes

Six presets applied to all chart types:

| Name | Character |
|---|---|
| Cyan-Purple | Cyan and purple tones (default) |
| Ocean | Blues and teals |
| Fire | Reds, oranges, yellows |
| Matrix | Greens |
| Neon | Mixed pastels and brights |
| Mono | White-to-dark grey |

For ordinal data (categorical axes), an ordinal D3 scale cycles through the palette.
For sequential data (heatmap), a D3 sequential scale interpolates between palette endpoints.

---

## 8. Chart Settings Panel

A right-side drawer opened via the Settings icon on a Widget Card. Closes when another widget's settings are opened or when X is clicked.

Settings available:

- **Title** — free-text input; updates the widget card title bar in real time.
- **Chart Type** — 9 options in a 3-column grid; switching type preserves all other config fields.
- **Color Scheme** — 6 options shown with 4-swatch color preview.
- **Display Options** — toggle switches for: Show Grid, Show Legend, Show Tooltip, Show Labels.
- **Chart-specific options**:
  - Bar: Orientation (Vertical / Horizontal).
  - Donut: Hole size slider (0–90%).
  - Line / Area: Interpolation (Linear / Monotone / Step).

---

## 9. Export

### 9.1 Widget Export

Available via the Download icon on each Widget Card (hover to reveal).
Uses html2canvas at 2× pixel density.
Downloads as `widget-{id}.png`.

### 9.2 Dashboard Export

Available via the **Export** button in the toolbar.
Captures the entire canvas element (not the full page) at 2× pixel density.
Downloads as `triangle-dashboard.png`.
Both exports use a dark background (`#0a0a0f`) and CORS-safe rendering.

---

## 10. Persistence

| Data | Persisted | Mechanism |
|---|---|---|
| Widget configs (title, chart type, axes, color, display options) | Yes | Zustand `persist` → `localStorage` key `triangle-visual-store` |
| Widget layout positions and sizes | Yes | Same |
| Datasets (raw row data) | No | In-memory only; cleared on page reload |
| UI state (open modals, active filter, panel open/closed) | No | In-memory only |

On page load, any persisted widgets whose `datasetId` no longer has a matching in-memory dataset will display the "No data connected" placeholder until data is re-imported.

---

## 11. State Architecture

Single Zustand store with Immer middleware, composed of three slices:

| Slice | Responsibility |
|---|---|
| `dataSlice` | `datasets: Record<string, DataSet>` — CRUD for imported datasets |
| `dashboardSlice` | `widgets`, `layouts` — widget CRUD, layout updates, duplication |
| `uiSlice` | Modal open states, active panel, canvas filter, preview dataset ID |

The `partialize` function in the persist middleware serialises only `widgets` and `layouts`, explicitly excluding raw row data and UI state.
