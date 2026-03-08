import type { DataSet } from "../types/dataset";
import { inferColumnType } from "../utils/typeInference";

function getByPath(obj: unknown, path: string): unknown {
  if (!path) return obj;
  return path.split(".").reduce((acc: unknown, key) => {
    if (acc && typeof acc === "object" && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function flattenObject(
  obj: Record<string, unknown>,
  prefix = "",
  depth = 0
): Record<string, unknown> {
  if (depth > 3) return obj;
  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (val && typeof val === "object" && !Array.isArray(val) && depth < 2) {
      Object.assign(
        result,
        flattenObject(val as Record<string, unknown>, fullKey, depth + 1)
      );
    } else {
      result[fullKey] = val;
    }
  }
  return result;
}

export async function parseJsonUrl(
  url: string,
  path: string
): Promise<DataSet> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  const json = await res.json();

  const data = getByPath(json, path);
  if (!Array.isArray(data)) {
    throw new Error(
      `Path "${path}" did not resolve to an array. Got: ${typeof data}`
    );
  }

  const flatRows = data.map((item: unknown) => {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      return flattenObject(item as Record<string, unknown>);
    }
    return { value: item };
  });

  const allKeys = Array.from(
    new Set(flatRows.flatMap((r) => Object.keys(r)))
  );

  const columns = allKeys.map((name) => ({
    name,
    type: inferColumnType(flatRows.map((r) => String(r[name] ?? ""))),
  }));

  return {
    id: `ds-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: url.split("/").pop() ?? "JSON Data",
    columns,
    rows: flatRows,
    source: { kind: "json", url, path },
    createdAt: Date.now(),
  };
}
