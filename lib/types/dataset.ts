export type ColumnType = "number" | "string" | "date" | "boolean" | "year";

export interface Column {
  name: string;
  type: ColumnType;
}

export type DataSource =
  | { kind: "csv"; fileName: string }
  | { kind: "excel"; fileName: string; sheet: string }
  | { kind: "sql"; query: string }
  | { kind: "googleSheets"; url: string }
  | { kind: "json"; url: string; path: string };

export interface DataSet {
  id: string;
  name: string;
  columns: Column[];
  rows: Record<string, unknown>[];
  source: DataSource;
  createdAt: number;
}
