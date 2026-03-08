# Triangle Visual — Senior Architecture Brief

> **Scope:** Competitive analysis against Tableau & Power BI — proposing 6 killer features + 7 UX fixes  
> **Stack:** Client-side only · React · D3 · Zustand · No backend required  
> **Date:** March 2026

---

## Table of Contents

1. [Application Overview](#1-application-overview)
2. [Killer Features](#2-killer-features)
3. [UX Improvement Recommendations](#3-ux-improvement-recommendations)
4. [Build Priority Matrix](#4-build-priority-matrix)

---

## 1. Application Overview

**Triangle Visual** is a browser-based, no-backend data visualization dashboard. It follows a three-step workflow:

**Import** → **Configure** → **Export**

Everything runs client-side — no server, no account, no upload limit. Users can import from CSV, Excel, SQLite, Google Sheets, and JSON APIs, then build dashboards with up to 9 chart types on a free-form canvas.

### Current Capabilities Summary

| Area | Details |
|---|---|
| Data Sources | CSV, Excel (.xlsx/.xls), SQLite (.db), Google Sheets, JSON URL |
| Chart Types | Bar, Line, Area, Pie, Donut, Scatter, Bubble, Heatmap, Treemap |
| Layout Engine | react-grid-layout v2, 24-column grid, drag + resize |
| Persistence | Zustand persist → localStorage (widget configs + layouts only) |
| Export | Per-widget PNG (2×) or full dashboard PNG (2×) via html2canvas |
| Charts | D3-based, fully responsive via ResizeObserver, hover tooltips |

---

## 2. Killer Features

Six proposed features targeting the most painful gaps in Tableau and Power BI.

---

### Feature 1 — Natural Language Chart Builder

**Pain Point:** Setup takes forever. Users waste time manually dragging columns to axes.

**Proposal:**  
Instead of mapping columns manually, the user simply types what they want:

> *"Show house prices by year as a bar chart, colored by region"*

The Claude API reads the dataset's column schema + the user's prompt, then returns a JSON widget config with chart type, axis mappings, and color scheme already applied. The chart renders immediately — zero drag-and-drop needed.

**Why it beats Tableau:**  
Tableau has "Ask Data" but it's locked to enterprise plans and requires a complex server setup. Triangle's version is free, built-in, and instant — available to every user on first load.

**Technical Approach:**
- Send column schema + prompt to Anthropic API (`claude-sonnet-4-20250514`)
- Model returns structured JSON: `{ chartType, xAxis, yAxis, groupBy, colorScheme }`
- Apply JSON directly to Zustand widget config
- Runs fully client-side — no backend proxy needed

---

### Feature 2 — Zero-Backend Shareable URL

**Pain Point:** Sharing dashboards in Tableau/Power BI requires a paid workspace ($70–$100/month).

**Proposal:**  
Compress the full Zustand state (widgets + layouts + column mappings) into a Base64 URL hash. Recipient opens `triangle.app/#eyJ...` and sees an identical dashboard instantly. No account. No server. No cost.

Raw row data is excluded from the URL (re-import prompt is shown on load) — keeping the URL size small.

**Why it kills Power BI:**  
Power BI's sharing requires publishing to a paid workspace. Triangle makes sharing a single-click, free-forever action.

**Technical Approach:**
- Serialize `{ widgets, layouts }` from Zustand store
- Compress with **lz-string** (`compressToEncodedURIComponent`)
- Write to `window.location.hash` on "Share" click
- On load: detect hash → decompress → hydrate store → show re-import prompt for data

---

### Feature 3 — Live Data Polling

**Pain Point:** Analysts re-upload data files manually every day. Real-time dashboards are locked behind complex connector licensing in Tableau.

**Proposal:**  
For JSON API and Google Sheets sources, add a **"Refresh interval"** toggle per dataset: `30s / 1min / 5min / 15min`. Charts animate smoothly to reflect new values using D3 transitions. Ideal for ops dashboards, live KPIs, stock feeds, and API monitoring.

**Why it beats Tableau:**  
Tableau requires purchasing specific live connector licenses. Triangle makes live data a simple toggle, zero configuration needed.

**Technical Approach:**
- `setInterval` per dataset registered in `dataSlice`
- On each tick: re-fetch URL → diff rows → update only changed datasets
- Zustand notifies only widgets whose `datasetId` matches → targeted D3 re-render
- D3 transitions animate value changes (300ms ease-out)
- Interval config stored in dataset metadata (persisted)

---

### Feature 4 — Canvas Version History

**Pain Point:** Tableau and Power BI have no undo for configuration changes. One wrong click can destroy hours of work.

**Proposal:**  
Every significant canvas action (add widget, delete widget, axis remap, chart type switch, layout resize) saves a timestamped snapshot to a localStorage ring buffer. A "History" drawer lets the user browse snapshots and click any point in time to restore — like Git, but for dashboards.

**Bonus:** A "Before/After" diff view highlights exactly what changed between two snapshots.

**Technical Approach:**
- Zustand middleware intercepts all `set()` calls
- Pushes serialized `{ widgets, layouts }` + timestamp to `history[]` array
- Max 50 snapshots — oldest discarded (ring buffer)
- Stored under `triangle-visual-history` localStorage key
- Restore: call `store.setState(snapshot)` → canvas re-renders

---

### Feature 5 — Guided Story Mode

**Pain Point:** Dashboards are static. Analysts need to walk stakeholders through insights in sequence, but Power BI's "Narratives" feature generates generic AI-written text with no designer control.

**Proposal:**  
Users define a sequence of "story steps" — each step highlights a specific widget, zooms the canvas into it, and shows a custom annotation bubble. The sequence auto-plays like a slideshow. Export as a self-contained HTML file or animated GIF for presentations.

**Why it beats Power BI:**  
Power BI's Narrative AI generates auto-text. Triangle gives full designer control over what story is told and how.

**Technical Approach:**
- Story config stored as array in widget metadata: `{ steps: [{ widgetId, note, duration }] }`
- Playback: CSS `transform: scale()` + `scroll-into-view` per step, `setTimeout` transitions
- Export HTML: inline full canvas + story script into a single `.html` file (no dependencies)
- Export GIF: `html2canvas` sequence → frames → `gif.js` encoder in Web Worker

---

### Feature 6 — AI Insight Annotations

**Pain Point:** Charts show numbers but give no context. Analysts spend hours writing commentary. Enterprise tools like Looker AI lock this behind expensive plans.

**Proposal:**  
Each widget card gets an "Explain" button. Clicking it sends the top 50 rows of data + axis config to the Claude API, which returns 2–3 bullet-point insights rendered as a dismissable annotation panel below the chart (e.g., *"2023 shows a 47% spike — the highest value in the dataset"*). User can keep, dismiss, or edit the annotations. Annotations are persisted with the widget config.

**Why it beats Looker AI:**  
Looker AI is gated behind enterprise licensing. Triangle surfaces AI insights for every user, on any chart, in one click.

**Technical Approach:**
- Prompt: `"Given this dataset schema and sample rows, return 2–3 concise bullet insights in JSON array format"`
- Model: `claude-sonnet-4-20250514`, max_tokens: 300
- Response parsed as `string[]` → rendered as annotation list below chart SVG
- Annotations stored in `widget.insights: string[]` → persisted via Zustand

---

## 3. UX Improvement Recommendations

Seven fixes identified from reviewing the current UI screenshot.

---

### Fix 1 — Toolbar Chart Type Overload

**Problem:** The toolbar displays all 9 chart types as flat text buttons simultaneously. This is cognitive overload on first visit and leaves new users unsure where to start.

**Current state:** `Bar | Line | Pie | Donut | Area | Scatter | Bubble | Heatmap | Treemap`

**Recommended fix:**  
Replace the 9 buttons with a single **"+ Add Chart"** button that opens a visual 3×3 picker modal showing chart thumbnail previews with names. After a user has used a chart type, it can appear as a shortcut — but only then (progressive disclosure).

**UX principle:** Hick's Law — the time to make a decision increases with the number of choices.

---

### Fix 2 — Sidebar CTA Hierarchy

**Problem:** The `+ Add Data Source` blue button is the most visually dominant element in the sidebar. But users who already have data loaded want to *manage* it, not import more. The CTA competes with the actual content.

**Recommended fix:**  
Remove the CTA from the sidebar entirely — import is already accessible via the toolbar. Replace with a subtle `+` icon inline with the group header. Let the sidebar be purely a management panel.

**UX principle:** Visual hierarchy should reflect frequency of use, not feature importance.

---

### Fix 3 — Widget Empty State: No Guided Onboarding

**Problem:** When a widget has data connected but axes aren't configured, it shows a vague placeholder. New users don't know the next step and abandon the workflow.

**Recommended fix:**  
Replace the placeholder with an inline **3-step progress indicator** inside the widget card:

```
① Data ✓  →  ② Map Axes  ←  ③ Style
```

Each step is clickable and navigates the user to the correct modal/panel. Step 2 should be highlighted with a subtle CTA color when it's the next action needed.

**UX principle:** Recognition over recall — show users what to do, don't make them figure it out.

---

### Fix 4 — Decimal Year Axis Bug

**Problem:** In the Area Chart screenshot, the X-axis shows `2.015, 2.016, 2.017...` — year values are being parsed as floats instead of integers. This makes the chart appear broken to users.

**Root cause:** D3 `scaleLinear` default tick formatter uses decimal notation for numbers in the 2000s range.

**Recommended fix:**  
In the column type inference step, detect 4-digit integers in range `1900–2100` and classify them as `year` type. For `year`-typed columns, use `d3.format("d")` (integer format) for axis tick labels. Also apply `Array.sort()` by numeric value before rendering to ensure chronological order.

```javascript
// Column type inference addition
if (Number.isInteger(val) && val >= 1900 && val <= 2100) return 'year';

// D3 axis tick format for year type
axisBottom(xScale).tickFormat(d3.format("d"))
```

---

### Fix 5 — Hidden Widget Actions (Discoverability)

**Problem:** All widget action buttons (Columns, Settings, Duplicate, Export, Remove) are hidden until mouse hover. On touch devices, they're unreachable. First-time users don't know these features exist.

**Recommended fix:**  
Always show a faint **`⋯`** icon pinned to the top-right corner of each widget card. On hover or tap, expand into the full action bar. This follows established patterns from Gmail, Notion, and Linear — users recognize it immediately.

**UX principle:** Affordance — interactive elements should signal their interactivity.

---

### Fix 6 — No Active Color Scheme Indicator

**Problem:** The active color scheme is only visible when the Chart Settings drawer is open. Users can't identify which scheme is applied to a widget at a glance while looking at the canvas overview.

**Recommended fix:**  
Add a **4-dot color swatch** to the widget title bar reflecting the active scheme's first 4 colors. Clicking the swatch opens a quick-pick popover for changing the scheme inline — no need to open the full Settings drawer.

This also improves the Settings workflow by reducing one step for the most frequently changed setting.

---

### Fix 7 — Empty Canvas Void

**Problem:** When no widgets exist, the canvas is completely black with no guidance. New users don't know what to do. This is a high bounce-rate risk on first visit.

**Recommended fix:**  
Show a centered **3-step visual onboarding** in the empty canvas:

```
[📁 Import Data]  →  [⚙️ Map Columns]  →  [📤 Export]
```

Each step includes an icon, a one-line description, and a clickable CTA. The onboarding disappears automatically once the first widget is created. This pattern is used successfully by Notion, Airtable, and Figma on empty project states.

---

## 4. Build Priority Matrix

Prioritized by **Impact vs Effort**.

### Do First — High Impact, Low Effort

These fixes are small code changes with immediate visible improvement:

- Fix decimal year axis bug (`d3.format("d")` + type inference)
- Always-visible `⋯` widget menu (CSS visibility change + minor restructure)
- Widget step indicator onboarding (new component, no state changes needed)
- Color scheme swatch in title bar (read from existing config, render 4 dots)

### Schedule Next — High Impact, High Effort

These are the features that create true competitive advantage:

- Natural Language Chart Builder (Claude API integration + column schema mapping)
- AI Insight Annotations (Claude API + annotation UI + persistence)
- Zero-Backend Shareable URL (lz-string compression + URL hash hydration)

### Quick Wins — Medium Impact, Low Effort

Good improvements that improve first-time user experience:

- Replace chart type toolbar → visual modal picker
- Empty canvas onboarding state
- Reduce sidebar CTA prominence

### Later — Lower Impact, Higher Effort

Valuable but can be deferred to a later sprint:

- Canvas Version History (Zustand middleware + ring buffer + history UI)
- Live Data Polling (interval management + D3 animated transitions)
- Guided Story Mode (story config + playback engine + GIF export)

---

## Appendix — Tech Stack Reference

| Library | Role | Notes |
|---|---|---|
| React + D3 | Chart rendering | SSR disabled on chart components |
| Zustand + Immer | State management | Three slices: data, dashboard, ui |
| react-grid-layout | Canvas layout | 24-column grid, localStorage persist |
| PapaParse | CSV parsing | Auto-detect delimiter |
| SheetJS | Excel parsing | First sheet by default |
| sql.js (WASM) | SQLite in-browser | No file = in-memory DB |
| html2canvas | PNG export | 2× pixel density |
| Anthropic API | AI features | claude-sonnet-4-20250514 |
| lz-string | URL sharing | `compressToEncodedURIComponent` |
| gif.js | Story export | Web Worker GIF encoder |

---

*Triangle Visual Architecture Brief · Senior Review · March 2026*
