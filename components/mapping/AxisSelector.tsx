"use client";

import * as Select from "@radix-ui/react-select";
import { ChevronDown } from "lucide-react";
import type { Column, ColumnType } from "@/lib/types/dataset";
import { cn } from "@/lib/utils/cn";

interface Props {
  label: string;
  columns: Column[];
  value: string | null;
  onChange: (value: string | null) => void;
  acceptedTypes?: ColumnType[];
  optional?: boolean;
}

export default function AxisSelector({ label, columns, value, onChange, acceptedTypes, optional }: Props) {
  const filtered = acceptedTypes
    ? columns.filter((c) => {
        if (acceptedTypes.includes(c.type)) return true;
        // treat "year" columns as compatible wherever "number" is accepted
        if (acceptedTypes.includes("number") && c.type === "year") return true;
        return false;
      })
    : columns;

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-[var(--text-secondary)]">
        {label}
        {optional && <span className="ml-1 text-[var(--text-muted)]">(optional)</span>}
      </label>
      <Select.Root value={value ?? "__none__"} onValueChange={(v) => onChange(v === "__none__" ? null : v)}>
        <Select.Trigger
          className={cn(
            "flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm",
            "glass text-[var(--text-primary)] hover:border-[var(--accent-cyan)]/40 transition-colors",
            "focus:outline-none focus:border-[var(--accent-cyan)]/50",
            !value && "text-[var(--text-muted)]"
          )}
        >
          <Select.Value placeholder="Select column..." />
          <Select.Icon><ChevronDown size={14} className="text-[var(--text-secondary)]" /></Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            className="z-[9999] rounded-xl overflow-hidden shadow-xl"
            style={{ background: "var(--bg-secondary)", border: "1px solid var(--glass-border)" }}
            position="popper"
            sideOffset={4}
          >
            <Select.Viewport className="p-1">
              {optional && (
                <Select.Item value="__none__" className={itemClass}>
                  <Select.ItemText>None</Select.ItemText>
                </Select.Item>
              )}
              {filtered.length === 0 ? (
                <div className="px-3 py-2 text-xs text-[var(--text-muted)]">
                  No compatible columns
                  {acceptedTypes && ` (need ${acceptedTypes.join(" or ")})`}
                </div>
              ) : (
                filtered.map((col) => (
                  <Select.Item key={col.name} value={col.name} className={itemClass}>
                    <Select.ItemText>
                      {col.name}
                      <span className="ml-2 text-[var(--text-muted)] text-xs">({col.type})</span>
                    </Select.ItemText>
                  </Select.Item>
                ))
              )}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}

const itemClass =
  "px-3 py-2 text-sm rounded-lg text-[var(--text-primary)] hover:bg-white/5 cursor-pointer outline-none data-[highlighted]:bg-white/8 transition-colors";
