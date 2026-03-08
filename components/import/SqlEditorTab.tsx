"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Play, Database } from "lucide-react";
import { runSqlQuery } from "@/lib/parsers/sqlParser";
import type { DataSet } from "@/lib/types/dataset";
import { GlassButton } from "@/components/ui/GlassButton";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import DataPreviewTable from "@/components/mapping/DataPreviewTable";

interface Props {
  onDataset: (ds: DataSet) => void;
}

const PLACEHOLDER = `-- Upload a .db file above, or write CREATE/INSERT statements
-- Example:
CREATE TABLE sales (region TEXT, revenue REAL, units INTEGER);
INSERT INTO sales VALUES ('North', 45000, 120), ('South', 38000, 95), ('East', 62000, 180), ('West', 51000, 145);
SELECT * FROM sales ORDER BY revenue DESC;`;

export default function SqlEditorTab({ onDataset }: Props) {
  const [query, setQuery] = useState("");
  const [dbFile, setDbFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<DataSet | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/x-sqlite3": [".db", ".sqlite", ".sqlite3"] },
    multiple: false,
    onDrop: (files) => files[0] && setDbFile(files[0]),
  });

  const runQuery = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setPreview(null);
    try {
      const ds = await runSqlQuery(dbFile, query);
      setPreview(ds);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [query, dbFile]);

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg px-4 py-3 text-center cursor-pointer transition-colors ${
          isDragActive
            ? "border-[var(--accent-cyan)] bg-[var(--accent-cyan-dim)]"
            : "border-[var(--glass-border)] hover:border-[var(--accent-cyan)]/40"
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex items-center justify-center gap-2 text-sm text-[var(--text-secondary)]">
          <Database size={14} />
          {dbFile ? (
            <span className="text-[var(--accent-cyan)]">{dbFile.name}</span>
          ) : (
            <span>Drop a .db/.sqlite file (optional)</span>
          )}
        </div>
      </div>

      <div className="relative">
        <textarea
          className="w-full h-48 glass rounded-lg px-3 py-2 text-sm font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none resize-none"
          placeholder={PLACEHOLDER}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          spellCheck={false}
        />
        <GlassButton
          variant="accent"
          size="sm"
          className="absolute bottom-3 right-3"
          onClick={runQuery}
          disabled={loading || !query.trim()}
        >
          {loading ? <LoadingSpinner className="w-3 h-3" /> : <Play size={13} />}
          Run
        </GlassButton>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 font-mono">
          {error}
        </p>
      )}

      {preview && (
        <div className="space-y-3">
          <p className="text-sm text-[var(--text-secondary)]">
            {preview.rows.length} rows · {preview.columns.length} columns
          </p>
          <DataPreviewTable dataset={preview} maxRows={8} />
          <GlassButton variant="accent" onClick={() => onDataset(preview)}>
            Add Dataset
          </GlassButton>
        </div>
      )}
    </div>
  );
}
