import type { ColumnType } from "../types/dataset";

const NUMBER_RE = /^-?(d+.?d*|.d+)([eE][+-]?d+)?$/;
const ISO_DATE_RE = /^d{4}-d{2}-d{2}(T[d:.Z+-]*)?$/;
const DATE_RE = /^d{1,2}[/-]d{1,2}[/-]d{2,4}$/;
const YEAR_RE = /^d{4}$/;
const BOOL_VALUES = new Set(["true", "false", "yes", "no", "1", "0"]);

export function inferColumnType(values: string[]): ColumnType {
  const nonEmpty = values.filter((v) => v != null && v.trim() !== "");
  if (nonEmpty.length === 0) return "string";

  const sample = nonEmpty.slice(0, 100);

  if (sample.every((v) => BOOL_VALUES.has(v.toLowerCase()))) return "boolean";
  if (sample.every((v) => ISO_DATE_RE.test(v.trim()) || DATE_RE.test(v.trim())))
    return "date";
  // Detect 4-digit year integers (1900-2100) before generic number check
  if (
    sample.every(
      (v) => YEAR_RE.test(v.trim()) && Number(v) >= 1900 && Number(v) <= 2100
    )
  )
    return "year";
  if (sample.every((v) => NUMBER_RE.test(v.trim()))) return "number";
  return "string";
}
