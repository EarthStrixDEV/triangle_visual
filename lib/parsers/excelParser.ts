import * as XLSX from "xlsx";
import type { DataSet } from "../types/dataset";
import { inferColumnType } from "../utils/typeInference";

export async function parseExcelFile(file: File): Promise<DataSet> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  // sheet_to_json with raw:true preserves native Excel numeric values,
  // avoiding the formatting loss (commas, currency symbols) that happens
  // when going through sheet_to_csv → PapaParse.
  const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    raw: true,
    defval: null,
  });

  if (!jsonRows.length) {
    return {
      id: `ds-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name.replace(/\.\w+$/, ""),
      columns: [],
      rows: [],
      source: { kind: "excel", fileName: file.name, sheet: sheetName },
      createdAt: Date.now(),
    };
  }

  const fieldNames = Object.keys(jsonRows[0]);

  const columns = fieldNames.map((name) => ({
    name,
    type: inferColumnType(jsonRows.map((r) => String(r[name] ?? ""))),
  }));

  // Re-cast each row value to match the inferred column type.
  // Excel numeric cells are already JS numbers, so Number() is a no-op for them.
  const rows = jsonRows.map((raw) => {
    const row: Record<string, unknown> = {};
    columns.forEach((col) => {
      const val = raw[col.name];
      if (col.type === "number" || col.type === "year") {
        const n = Number(val);
        row[col.name] = isNaN(n) ? null : n;
      } else if (col.type === "boolean") {
        const s = String(val ?? "").toLowerCase();
        row[col.name] = ["true", "yes", "1"].includes(s);
      } else {
        row[col.name] = val != null ? String(val) : "";
      }
    });
    return row;
  });

  return {
    id: `ds-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name.replace(/\.\w+$/, ""),
    columns,
    rows,
    source: { kind: "excel", fileName: file.name, sheet: sheetName },
    createdAt: Date.now(),
  };
}
