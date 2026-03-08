export type ChartType =
  | "bar"
  | "line"
  | "pie"
  | "donut"
  | "area"
  | "scatter"
  | "bubble"
  | "heatmap"
  | "treemap";

export type ColorScheme =
  | "cyan-purple"
  | "ocean"
  | "fire"
  | "matrix"
  | "neon"
  | "mono";

export interface WidgetConfig {
  title: string;
  chartType: ChartType;
  datasetId: string | null;
  colorScheme: ColorScheme;
  // Axis mapping
  xAxis: string | null;
  yAxis: string | null;
  groupBy: string | null;
  sizeAxis: string | null;
  valueAxis: string | null;
  labelAxis: string | null;
  // Visual options
  showGrid: boolean;
  showLegend: boolean;
  showTooltip: boolean;
  showLabels: boolean;
  // Chart-specific
  donutHole: number;
  barOrientation: "vertical" | "horizontal";
  barGrouping: "grouped" | "stacked";
  lineInterpolation: "linear" | "monotone" | "step";
  areaStacked: boolean;
}

export interface Widget {
  id: string;
  config: WidgetConfig;
  createdAt: number;
  insights?: string[];
}

export function defaultWidgetConfig(chartType: ChartType): WidgetConfig {
  return {
    title: `New ${chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart`,
    chartType,
    datasetId: null,
    colorScheme: "cyan-purple",
    xAxis: null,
    yAxis: null,
    groupBy: null,
    sizeAxis: null,
    valueAxis: null,
    labelAxis: null,
    showGrid: true,
    showLegend: true,
    showTooltip: true,
    showLabels: false,
    donutHole: 0.6,
    barOrientation: "vertical",
    barGrouping: "grouped",
    lineInterpolation: "monotone",
    areaStacked: false,
  };
}
