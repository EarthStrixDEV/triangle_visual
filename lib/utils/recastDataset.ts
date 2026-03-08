import type { DataSet, ColumnType } from "@/lib/types/dataset";

/**
 * Returns a new DataSet with columns re-typed and rows re-cast accordingly.
 * Used when the user manually overrides inferred column types in the import UI.
 */
export function recastDataset(
  dataset: DataSet,
  overrides: Record<string, ColumnType>
): DataSet {
  const columns = dataset.columns.map((col) => ({
    ...col,
    type: overrides[col.name] ?? col.type,
  }));

  const rows = dataset.rows.map((raw) => {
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
        // string or date
        row[col.name] = val != null ? String(val) : "";
      }
    });
    return row;
  });

  return { ...dataset, columns, rows };
}
