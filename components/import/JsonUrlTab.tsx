"use client";

import { useState } from "react";
import { Globe } from "lucide-react";
import { parseJsonUrl } from "@/lib/parsers/jsonParser";
import type { DataSet } from "@/lib/types/dataset";
import { GlassButton } from "@/components/ui/GlassButton";
import { GlassInput } from "@/components/ui/GlassInput";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import DataPreviewTable from "@/components/mapping/DataPreviewTable";

interface Props {
  onDataset: (ds: DataSet) => void;
}

export default function JsonUrlTab({ onDataset }: Props) {
  const [url, setUrl] = useState("");
  const [path, setPath] = useState("");
  const [preview, setPreview] = useState<DataSet | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJson = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setPreview(null);
    try {
      const ds = await parseJsonUrl(url.trim(), path.trim());
      setPreview(ds);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <GlassInput
        label="JSON URL"
        placeholder="https://api.example.com/data.json"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <GlassInput
        label="Array path (dot notation, leave empty for root)"
        placeholder="data.items  or  results"
        value={path}
        onChange={(e) => setPath(e.target.value)}
      />

      <GlassButton
        variant="accent"
        onClick={fetchJson}
        disabled={loading || !url.trim()}
      >
        {loading ? <LoadingSpinner className="w-4 h-4" /> : <Globe size={14} />}
        Fetch JSON
      </GlassButton>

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
