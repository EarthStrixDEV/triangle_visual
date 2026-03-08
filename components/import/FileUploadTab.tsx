"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText } from "lucide-react";
import { parseCsvText } from "@/lib/parsers/csvParser";
import { parseExcelFile } from "@/lib/parsers/excelParser";
import type { DataSet, ColumnType } from "@/lib/types/dataset";
import { recastDataset } from "@/lib/utils/recastDataset";
import { GlassButton } from "@/components/ui/GlassButton";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import DataPreviewTable from "@/components/mapping/DataPreviewTable";
import ColumnTypeEditor from "@/components/import/ColumnTypeEditor";

interface Props {
  onDataset: (ds: DataSet) => void;
}

export default function FileUploadTab({ onDataset }: Props) {
  const [preview, setPreview] = useState<DataSet | null>(null);
  const [columnOverrides, setColumnOverrides] = useState<Record<string, ColumnType>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    setPreview(null);
    try {
      let ds: DataSet;
      if (file.name.match(/\.(xlsx|xls)$/i)) {
        ds = await parseExcelFile(file);
      } else {
        const text = await file.text();
        ds = parseCsvText(text, file.name.replace(/\.\w+$/, ""), {
          kind: "csv",
          fileName: file.name,
        });
      }
      setPreview(ds);
      setColumnOverrides({});
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "text/csv": [".csv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
    },
    multiple: false,
    onDrop: (files) => files[0] && processFile(files[0]),
  });

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? "border-[var(--accent-cyan)] bg-[var(--accent-cyan-dim)]"
            : "border-[var(--glass-border)] hover:border-[var(--accent-cyan)]/40"
        }`}
      >
        <input {...getInputProps()} />
        <Upload
          size={32}
          className={`mx-auto mb-3 ${isDragActive ? "text-[var(--accent-cyan)]" : "text-[var(--text-muted)]"}`}
        />
        <p className="text-sm text-[var(--text-secondary)]">
          {isDragActive ? "Drop file here..." : "Drop CSV, XLS, or XLSX here, or click to browse"}
        </p>
        <p className="text-xs text-[var(--text-muted)] mt-1">Supports .csv, .xlsx, .xls</p>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <LoadingSpinner className="w-4 h-4" /> Parsing file...
        </div>
      )}

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {preview && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <FileText size={14} />
            <span className="font-medium text-[var(--text-primary)]">{preview.name}</span>
            <span className="text-[var(--text-muted)]">
              · {preview.rows.length} rows · {preview.columns.length} columns
            </span>
          </div>
          <ColumnTypeEditor
            columns={preview.columns}
            overrides={columnOverrides}
            onChange={setColumnOverrides}
          />
          <DataPreviewTable dataset={preview} maxRows={8} />
          <GlassButton
            variant="accent"
            onClick={() => {
              const ds = Object.keys(columnOverrides).length
                ? recastDataset(preview, columnOverrides)
                : preview;
              onDataset(ds);
            }}
          >
            Add Dataset
          </GlassButton>
        </div>
      )}
    </div>
  );
}
