"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { parseGoogleSheet } from "@/lib/parsers/googleSheetsParser";
import type { DataSet } from "@/lib/types/dataset";
import { GlassButton } from "@/components/ui/GlassButton";
import { GlassInput } from "@/components/ui/GlassInput";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import DataPreviewTable from "@/components/mapping/DataPreviewTable";

interface Props {
  onDataset: (ds: DataSet) => void;
}

export default function GoogleSheetsTab({ onDataset }: Props) {
  const [url, setUrl] = useState("");
  const [preview, setPreview] = useState<DataSet | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSheet = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setPreview(null);
    try {
      const ds = await parseGoogleSheet(url.trim());
      setPreview(ds);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-xs text-[var(--text-muted)] bg-white/3 rounded-lg px-3 py-2 border border-white/5">
        Share your Google Sheet (anyone with link), then paste the URL below.
      </div>

      <div className="flex gap-2">
        <GlassInput
          className="flex-1"
          placeholder="https://docs.google.com/spreadsheets/d/..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchSheet()}
        />
        <GlassButton
          variant="accent"
          onClick={fetchSheet}
          disabled={loading || !url.trim()}
        >
          {loading ? <LoadingSpinner className="w-4 h-4" /> : <Download size={14} />}
          Fetch
        </GlassButton>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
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
