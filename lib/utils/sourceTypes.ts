import type { DataSource } from "@/lib/types/dataset";

export const SOURCE_TYPE_META: Record<
  DataSource["kind"],
  { label: string; groupLabel: string; color: string }
> = {
  csv:          { label: "CSV",           groupLabel: "CSV Files",      color: "#00d4ff" },
  excel:        { label: "Excel",         groupLabel: "Excel Files",    color: "#22c55e" },
  sql:          { label: "SQL Query",     groupLabel: "SQL Queries",    color: "#a855f7" },
  googleSheets: { label: "Google Sheets", groupLabel: "Google Sheets",  color: "#f59e0b" },
  json:         { label: "JSON URL",      groupLabel: "JSON URLs",      color: "#3b82f6" },
};

export const SOURCE_ORDER: DataSource["kind"][] = [
  "csv", "excel", "sql", "googleSheets", "json",
];
