"use client";

import type { ColumnType } from "@/lib/types/dataset";

const TYPE_OPTIONS: { value: ColumnType; label: string }[] = [
  { value: "string", label: "Text" },
  { value: "number", label: "Number" },
  { value: "year", label: "Year" },
  { value: "date", label: "Date" },
  { value: "boolean", label: "Boolean" },
];

const TYPE_COLORS: Record<ColumnType, string> = {
  string: "text-[var(--accent-cyan)]",
  number: "text-[#22c55e]",
  year: "text-[#a855f7]",
  date: "text-[#f59e0b]",
  boolean: "text-[#3b82f6]",
};

interface ColumnDef {
  name: string;
  type: ColumnType;
}

interface Props {
  columns: ColumnDef[];
  overrides: Record<string, ColumnType>;
  onChange: (overrides: Record<string, ColumnType>) => void;
}

export default function ColumnTypeEditor({ columns, overrides, onChange }: Props) {
  const effectiveType = (col: ColumnDef): ColumnType => overrides[col.name] ?? col.type;

  return (
    <div className="space-y-1">
      <p className="text-xs text-[var(--text-muted)] mb-2">Override detected column types if needed:</p>
      <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
        {columns.map((col) => {
          const current = effectiveType(col);
          const isOverridden = overrides[col.name] != null && overrides[col.name] !== col.type;
          return (
            <div
              key={col.name}
              className="flex items-center gap-2 bg-white/5 border border-[var(--glass-border)] rounded-lg px-2.5 py-1.5"
            >
              <span
                className={`text-xs font-mono truncate flex-1 ${TYPE_COLORS[current]}`}
                title={col.name}
              >
                {col.name}
              </span>
              <select
                value={current}
                onChange={(e) => {
                  const newType = e.target.value as ColumnType;
                  const next = { ...overrides };
                  if (newType === col.type) {
                    delete next[col.name];
                  } else {
                    next[col.name] = newType;
                  }
                  onChange(next);
                }}
                className={`text-xs bg-transparent border-0 outline-none cursor-pointer ${
                  isOverridden ? "text-[#f59e0b]" : "text-[var(--text-muted)]"
                }`}
              >
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#0a0a0f] text-[var(--text-primary)]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
    </div>
  );
}
