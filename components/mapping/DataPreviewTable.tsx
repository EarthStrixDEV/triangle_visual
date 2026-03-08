"use client";

import type { DataSet } from "@/lib/types/dataset";

interface Props {
  dataset: DataSet;
  maxRows?: number;
}

export default function DataPreviewTable({ dataset, maxRows = 10 }: Props) {
  const rows = dataset.rows.slice(0, maxRows);

  if (!dataset.columns.length) {
    return <p className="text-sm text-[var(--text-muted)]">No data to preview</p>;
  }

  return (
    <div className="overflow-auto rounded-lg border" style={{ borderColor: "var(--border-subtle)", maxHeight: 240 }}>
      <table className="min-w-full text-xs">
        <thead>
          <tr style={{ background: "rgba(255,255,255,0.03)" }}>
            {dataset.columns.map((col) => (
              <th
                key={col.name}
                className="px-3 py-2 text-left font-medium text-[var(--text-secondary)] whitespace-nowrap border-b"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <div className="flex items-center gap-1">
                  {col.name}
                  <span className="text-[var(--text-muted)] text-[10px] font-normal">
                    ({col.type})
                  </span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              className="border-b hover:bg-white/2 transition-colors"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              {dataset.columns.map((col) => (
                <td key={col.name} className="px-3 py-1.5 text-[var(--text-primary)] whitespace-nowrap max-w-32 overflow-hidden text-ellipsis">
                  {String(row[col.name] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {dataset.rows.length > maxRows && (
        <p className="px-3 py-2 text-xs text-[var(--text-muted)]">
          Showing {maxRows} of {dataset.rows.length} rows
        </p>
      )}
    </div>
  );
}
