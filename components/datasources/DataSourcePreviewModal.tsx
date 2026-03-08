"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useStore } from "@/lib/store";
import DataPreviewTable from "@/components/mapping/DataPreviewTable";
import { SOURCE_TYPE_META } from "@/lib/utils/sourceTypes";

export default function DataSourcePreviewModal() {
  const previewDatasetId = useStore((s) => s.previewDatasetId);
  const setPreviewDatasetId = useStore((s) => s.setPreviewDatasetId);
  const datasets = useStore((s) => s.datasets);

  const dataset = previewDatasetId ? (datasets[previewDatasetId] ?? null) : null;
  const open = !!dataset;

  if (!dataset) return null;

  const meta = SOURCE_TYPE_META[dataset.source.kind];

  // Human-readable source detail
  let sourceDetail = "";
  const src = dataset.source;
  if (src.kind === "csv" || src.kind === "excel") sourceDetail = src.fileName;
  else if (src.kind === "sql") sourceDetail = src.query;
  else if (src.kind === "googleSheets") sourceDetail = src.url;
  else if (src.kind === "json") sourceDetail = src.url;

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && setPreviewDatasetId(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl flex flex-col animate-fade-in"
          style={{ background: "var(--bg-secondary)", border: "1px solid var(--glass-border)" }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-6 py-4 border-b flex-none"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-3 h-3 rounded-full flex-none"
                style={{ background: meta.color }}
              />
              <div className="min-w-0">
                <Dialog.Title className="text-base font-semibold text-[var(--text-primary)] truncate">
                  {dataset.name}
                </Dialog.Title>
                <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                  {meta.label}
                  {sourceDetail && ` · ${sourceDetail}`}
                </p>
              </div>
            </div>
            <Dialog.Close asChild>
              <button className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors flex-none ml-4">
                <X size={16} />
              </button>
            </Dialog.Close>
          </div>

          {/* Stats row */}
          <div
            className="flex gap-6 px-6 py-3 border-b flex-none"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            {[
              { label: "Rows", value: dataset.rows.length.toLocaleString() },
              { label: "Columns", value: dataset.columns.length },
              { label: "Type", value: meta.label },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">{label}</p>
                <p className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">{value}</p>
              </div>
            ))}
          </div>

          {/* Columns */}
          <div
            className="px-6 py-3 border-b flex-none"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <p className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-2">
              Schema
            </p>
            <div className="flex flex-wrap gap-1.5">
              {dataset.columns.map((col) => (
                <span
                  key={col.name}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs glass"
                >
                  <span
                    className="text-[10px] px-1 py-0.5 rounded font-mono"
                    style={{
                      background:
                        col.type === "number"
                          ? "rgba(0,212,255,0.15)"
                          : col.type === "date"
                          ? "rgba(168,85,247,0.15)"
                          : "rgba(255,255,255,0.06)",
                      color:
                        col.type === "number"
                          ? "var(--accent-cyan)"
                          : col.type === "date"
                          ? "var(--accent-purple)"
                          : "var(--text-muted)",
                    }}
                  >
                    {col.type}
                  </span>
                  <span className="text-[var(--text-primary)]">{col.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Data preview */}
          <div className="flex-1 overflow-auto p-6">
            <p className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-3">
              Data Preview
            </p>
            <DataPreviewTable dataset={dataset} maxRows={100} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
