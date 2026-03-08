import type { DataSet } from "../types/dataset";
import { inferColumnType } from "../utils/typeInference";

let sqlJsPromise: Promise<unknown> | null = null;

export async function initSqlJs() {
  if (!sqlJsPromise) {
    sqlJsPromise = import("sql.js").then((mod) => {
      const initFn = mod.default ?? mod;
      return (initFn as (config: unknown) => Promise<unknown>)({
        locateFile: () => "/sql-wasm.wasm",
      });
    });
  }
  return sqlJsPromise;
}

export async function runSqlQuery(
  dbFile: File | null,
  query: string
): Promise<DataSet> {
  const SQL = (await initSqlJs()) as {
    Database: new (data?: ArrayBuffer | Uint8Array | null) => {
      run: (sql: string) => void;
      exec: (sql: string) => Array<{
        columns: string[];
        values: unknown[][];
      }>;
      close: () => void;
    };
  };

  let db: ReturnType<typeof SQL.Database.prototype.constructor>;

  if (dbFile) {
    const buffer = await dbFile.arrayBuffer();
    db = new SQL.Database(new Uint8Array(buffer));
  } else {
    db = new SQL.Database();
  }

  let results: Array<{ columns: string[]; values: unknown[][] }>;
  try {
    results = db.exec(query);
  } finally {
    db.close();
  }

  if (!results.length) {
    return {
      id: `ds-${Date.now()}`,
      name: "SQL Result",
      columns: [],
      rows: [],
      source: { kind: "sql", query },
      createdAt: Date.now(),
    };
  }

  const { columns, values } = results[0];
  const rows = values.map((row) => {
    const obj: Record<string, unknown> = {};
    columns.forEach((col, i) => {
      obj[col] = row[i];
    });
    return obj;
  });

  const cols = columns.map((name) => ({
    name,
    type: inferColumnType(rows.map((r) => String(r[name] ?? ""))),
  }));

  return {
    id: `ds-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: "SQL Result",
    columns: cols,
    rows,
    source: { kind: "sql", query },
    createdAt: Date.now(),
  };
}
