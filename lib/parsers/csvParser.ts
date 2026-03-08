import Papa from "papaparse";
import type { DataSet } from "../types/dataset";
import { inferColumnType } from "../utils/typeInference";

export function parseCsvText(
  csvText: string,
  name: string,
  source: DataSet["source"]
): DataSet {
  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });

  const rawRows = result.data;
  const fieldNames = result.meta.fields ?? [];

  const columns = fieldNames.map((name) => ({
    name,
    type: inferColumnType(rawRows.map((r) => String(r[name] ?? ""))),
  }));

  // Cast numeric and boolean values
  const rows = rawRows.map((raw) => {
    const row: Record<string, unknown> = {};
    columns.forEach((col) => {
      const raw_val = raw[col.name];
      if (col.type === "number" || col.type === "year") {
        row[col.name] = raw_val != null && raw_val !== "" ? Number(raw_val) : null;
      } else if (col.type === "boolean") {
        row[col.name] = ["true", "yes", "1"].includes(
          String(raw_val).toLowerCase()
        );
      } else {
        row[col.name] = raw_val ?? "";
      }
    });
    return row;
  });

  return {
    id: `ds-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    columns,
    rows,
    source,
    createdAt: Date.now(),
  };
}
